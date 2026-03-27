import { Injectable } from '@nestjs/common';
import { EventEmitter2, OnEvent } from '@nestjs/event-emitter';
import { RolesEnum, DocumentHandlers } from 'src/common/handlers.types';
import { DataSource } from 'typeorm';
import { DocumentSolutionAssignment } from './entities/document_solution_assignment.entity';
import { User } from 'src/user/entities/users.entity';
import { Document } from 'src/document/entities/document.entity';
import { ApprovalType } from 'src/stage/entities/stage.entity';
import { SolutionAssignment } from 'src/solution-assignment/entities/solution-assignment.entity';
import { DocumentHistory } from 'src/document-history/entities/document-history.entity';

@Injectable()
export class DocumentSolutionAssignmentService {
  constructor(
    private readonly eventEmmitter: EventEmitter2,
    private readonly dataSource: DataSource,
  ) {}

  async getDocumentAssignment(
    documentId: number,
    relations: string[] = [],
    user: User,
  ) {
    const blockingExists = await this.dataSource
      .getRepository(DocumentSolutionAssignment)
      .createQueryBuilder('dsa')
      .where('dsa.documentId = :documentId', { documentId })
      .andWhere('dsa.assigneeEMPID = :empId', { empId: user.EMP_ID })
      .andWhere('dsa.allowMultiple = :allowMultiple', { allowMultiple: false })
      .andWhere((qb) => {
        const subQuery = qb
          .subQuery()
          .select('1')
          .from(DocumentHistory, 'dh')
          .where('dh.documentId = dsa.documentId')
          .andWhere('dh.userEMPID = dsa.assigneeEMPID')
          .andWhere('dh.solutionId = dsa.solutionId')
          .getQuery();
        return `EXISTS (${subQuery})`;
      })
      .getExists(); // или .getCount() > 0

    if (blockingExists) {
      return []; // блокирующая история есть – возвращаем пустой результат
    }

    // Иначе возвращаем все назначения для этого документа и пользователя
    const assignments = await this.dataSource
      .getRepository(DocumentSolutionAssignment)
      .createQueryBuilder('dsa')
      .leftJoinAndSelect('dsa.solution', 'solution')
      .where('dsa.documentId = :documentId', { documentId })
      .andWhere('dsa.assigneeEMPID = :empId', { empId: user.EMP_ID })
      .getMany();

    return assignments;
  }

  @OnEvent(DocumentHandlers.LEAVE_REQUEST_HANDLER)
  async setDocumentSolutionAssignment(document: Document) {
    const { author, current_stage } = document;
    // Получение пользователей по ролям
    const [documentAuthor] = (await this.eventEmmitter.emitAsync(
      RolesEnum.FIND_DOCUMENT_AUTHOR,
      author?.PER_NUM,
    )) as User[];
    const [immediateBoss] = (await this.eventEmmitter.emitAsync(
      RolesEnum.FIND_IMMEDIATE_BOSS,
      author?.PER_NUM,
    )) as User[];
    const [departmentBoss] = (await this.eventEmmitter.emitAsync(
      RolesEnum.FIND_DEPARTMENT_BOSS,
      author?.PER_NUM,
    )) as User[];
    // Хелпер для получения исполнителя по роли
    const resolveAssignee = async (
      role: RolesEnum,
    ): Promise<User | undefined> => {
      switch (role) {
        case RolesEnum.FIND_DEPARTMENT_BOSS:
          return departmentBoss;
        case RolesEnum.FIND_IMMEDIATE_BOSS:
          return immediateBoss;
        case RolesEnum.FIND_DOCUMENT_AUTHOR:
          return documentAuthor;
        default:
          return (await this.eventEmmitter.emitAsync(role))[0] as User;
      }
    };
    //   // Хелпер для создания одного назначения
    const createDocumentAssignment = async (
      sa: SolutionAssignment,
      assignee: User,
    ): Promise<DocumentSolutionAssignment> => {
      const dsa = this.dataSource.manager.create(DocumentSolutionAssignment, {
        solution: sa.solution,
        status: sa.status,
        allowMultiple: sa.allowMultiple,
        moveToStage: sa.moveToStage,
        document,
        stage: current_stage,
        order: sa.order,
        assignee,
      });

      return await this.dataSource.manager.save(dsa);
    };
    const { assignment, approval_type } = current_stage;

    if (approval_type === ApprovalType.NON_AGREEMENT) {
      const promises = assignment.map(async (sa) => {
        const assignee = await resolveAssignee(sa.role);
        if (!assignee)
          throw new Error(`Пользователь не найден для роли ${sa.role}`);
        return createDocumentAssignment(sa, assignee);
      });
      const results = await Promise.all(promises);
      return results.filter(Boolean);
    }

    if (approval_type === ApprovalType.SEQUENTIAL) {
      const groups = this.buildSequentialGroups(assignment);
      // Получаем уже созданные назначения для этого этапа
      const existing = await this.dataSource.manager.find(
        DocumentSolutionAssignment,
        {
          where: {
            document: { id: document.id },
            stage: { id: current_stage.id },
          },
          order: { id: 'ASC' }, // важен порядок создания
          relations: ['document', 'stage', 'solution', 'assignee'], // для проверки завершённости
        },
      );

      // Определяем, сколько групп уже полностью создано
      let createdGroupsCount = 0;
      let remaining = existing.length;
      for (const group of groups) {
        if (remaining >= group.length) {
          remaining -= group.length;
          createdGroupsCount++;
        } else {
          break;
        }
      }

      // Если все группы уже созданы — ничего не делаем
      if (createdGroupsCount === groups.length) {
        return;
      }
      // Проверяем, завершена ли предыдущая группа (если она существует)
      let previousGroupCompleted = true;
      if (createdGroupsCount > 0) {
        const prevGroup = groups[createdGroupsCount - 1];
        const prevGroupAssignments = existing.slice(-prevGroup.length);
        const completionStatuses = await Promise.all(
          prevGroupAssignments.map(
            async (assignment) => await this.isAssignmentCompleted(assignment),
          ),
        );
        // Группа завершена, если хотя бы одно задание выполнено (альтернативные решения)
        previousGroupCompleted = completionStatuses.some((v) => v === true);
      }

      // Если предыдущая группа выполнена — создаём следующую
      if (previousGroupCompleted) {
        const nextGroup = groups[createdGroupsCount];

        const created = [];
        let count = 1;

        for (const sa of nextGroup) {
          const assignee = await resolveAssignee(sa.role);

          if (!assignee) continue; // или выбросить ошибку

          if (sa.role === RolesEnum.FIND_IMMEDIATE_BOSS) {
            if (departmentBoss.EMP_ID === immediateBoss.EMP_ID) {
              if (count === nextGroup.length) {
                const lastGroup = groups[createdGroupsCount + 1];
                for (let sas of lastGroup) {
                  const asgn = await resolveAssignee(sas.role);
                  if (!asgn) continue;
                  created.push(await createDocumentAssignment(sas, asgn));
                }
                continue;
              } else {
                count++;
                continue;
              }
            }
            if (document.author.EMP_ID === departmentBoss.EMP_ID) {
              if (count === nextGroup.length) {
                const lastGroup = groups[createdGroupsCount + 1];
                for (let sas of lastGroup) {
                  const asgn = await resolveAssignee(
                    RolesEnum.FIND_IMMEDIATE_BOSS,
                  );
                  if (!asgn) continue;
                  created.push(await createDocumentAssignment(sas, asgn));
                }
                continue;
              } else {
                count++;
                continue;
              }
            }
          }
          if (sa.role === RolesEnum.FIND_DEPARTMENT_BOSS) {
            if (document.author.EMP_ID === departmentBoss.EMP_ID) continue;
          }

          created.push(await createDocumentAssignment(sa, assignee));
        }
        return created;
      } else {
        // Текущая группа ещё не завершена, ничего не делаем
        return;
      }
    }
  }
  /**
   * Построение групп последовательности.
   * Группа — это набор SolutionAssignment, которые должны быть созданы одновременно.
   * Группы упорядочены по возрастанию order.
   */
  private buildSequentialGroups(
    assignments: SolutionAssignment[],
  ): SolutionAssignment[][] {
    // 1. Собираем для каждой роли минимальный числовой order (если есть)
    const roleOrderMap = new Map<string, number>();
    for (const a of assignments) {
      if (a.order !== null) {
        const current = roleOrderMap.get(a.role);
        if (current === undefined || a.order < current) {
          roleOrderMap.set(a.role, a.order);
        }
      }
    }

    // 2. Обогащаем записи с null: присваиваем им order из roleOrderMap, если есть
    const enriched = assignments.map((a) => {
      if (a.order !== null) return a;
      const roleOrder = roleOrderMap.get(a.role);
      if (roleOrder !== undefined) {
        // Создаём копию с новым order (не мутируем оригинал)
        return { ...a, order: roleOrder };
      }
      return a;
    });

    // 3. Группируем по order (числовые значения)
    const groupsMap = new Map<number, SolutionAssignment[]>();
    for (const a of enriched) {
      const order = a.order;
      if (order === null) {
        // Если всё ещё null (роль без числового order) — помещаем в самую последнюю группу
        const FALLBACK_ORDER = Number.MAX_SAFE_INTEGER;
        if (!groupsMap.has(FALLBACK_ORDER)) groupsMap.set(FALLBACK_ORDER, []);
        groupsMap.get(FALLBACK_ORDER)!.push(a);
      } else {
        if (!groupsMap.has(order)) groupsMap.set(order, []);
        groupsMap.get(order)!.push(a);
      }
    }

    // 4. Возвращаем группы в порядке возрастания order
    const sortedOrders = Array.from(groupsMap.keys()).sort((a, b) => a - b);
    return sortedOrders.map((order) => groupsMap.get(order)!);
  }

  /**
   * Проверка, завершено ли задание.
   * Завершённым считается задание, по которому уже принято решение и которое нельзя использовать многократно
   * (т.е. существует запись в DocumentHistory с соответствующими document, stage, solution, user).
   */
  private async isAssignmentCompleted(
    assignment: DocumentSolutionAssignment,
  ): Promise<boolean> {
    if (assignment.allowMultiple === true) return false;
    const history = await this.dataSource.manager.findOne(DocumentHistory, {
      where: {
        document: { id: assignment.document.id },
        stage: { id: assignment.stage.id },
        solution: { id: assignment.solution.id },
        user: { EMP_ID: assignment.assignee.EMP_ID },
      },
    });
    console.log(history);

    return !!history;
  }
}
