// src/document/document.service.ts
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Document } from './entities/document.entity';
import { DocumentTypeService } from '../document-type/document-type.service';
import { WorkflowService } from '../workflow/workflow.service';
import { User } from '../user/entities/user.entity';
import { IWorkflowDefinition, INode } from '@workflow-engine/core';
import { UserService } from '../user/user.service';

@Injectable()
export class DocumentService {
  constructor(
    @InjectRepository(Document)
    private documentRepo: Repository<Document>,
    private documentTypeService: DocumentTypeService,
    private workflowService: WorkflowService,
    private userService: UserService,
  ) {}

  // -------------------------------------------------------------------------
  // Создание документа
  // -------------------------------------------------------------------------
  async createDocument(
    typeName: string,
    context: any,
    author: User,
    parentDocumentId?: string,
  ): Promise<Document> {
    const docType = await this.documentTypeService.findByName(typeName);
    if (!docType)
      throw new NotFoundException(`Тип документа "${typeName}" не найден`);

    // 1. Автоматически добавляем автора
    context.authorId = author.PER_NUM;

    // 2. Валидация обогащённого контекста (руководители вычисляются позже через $fn)
    this.documentTypeService.validateContext(docType, context);

    // 3. Запуск workflow
    const instanceId = await this.workflowService.start(typeName, context);

    // 4. Сохраняем документ
    const document = this.documentRepo.create({
      documentType: docType,
      author,
      context,
      workflowInstanceId: instanceId,
    });

    // Устанавливаем родительский документ, если передан
    if (parentDocumentId) {
      const parent = await this.documentRepo.findOne({
        where: { id: parentDocumentId },
      });
      if (!parent)
        throw new NotFoundException('Родительский документ не найден');
      document.parentDocument = parent;
    }

    return this.documentRepo.save(document);
  }

  // -------------------------------------------------------------------------
  // Отправка события (универсальный метод)
  // -------------------------------------------------------------------------
  async sendEvent(
    documentId: string,
    event: string,
    eventData: any,
    currentUser: User,
    branchId?: string,
  ): Promise<Document> {
    const enrichedData = { ...eventData, userId: currentUser.PER_NUM };
    const document = await this.documentRepo.findOneOrFail({
      where: { id: documentId },
      relations: ['documentType'],
    });

    // 1. Загружаем состояние workflow, чтобы узнать текущий узел
    const workflowState = await this.workflowService.getState(
      document.workflowInstanceId,
    );
    if (!workflowState) throw new Error('Состояние процесса не найдено');

    // 2. Находим конфигурацию текущего узла
    const def = document.documentType.workflowDefinition as IWorkflowDefinition;
    let currentNode: INode | undefined;

    if (branchId) {
      // Ищем ветку и её текущий узел
      const branch = workflowState.branches?.find(
        (b) => b.branchId === branchId,
      );
      if (!branch) throw new BadRequestException('Ветка не найдена');
      currentNode = def.nodes.find((n) => n.id === branch.currentNodeId);
    } else {
      currentNode = def.nodes.find((n) => n.id === workflowState.currentNodeId);
    }

    if (!currentNode || currentNode.type !== 'task') {
      throw new BadRequestException('Сейчас нельзя отправить событие');
    }

    // 3. Проверяем права на выполнение действия
    await this.checkTaskPermission(
      currentNode,
      workflowState.context,
      currentUser,
      event,
    );

    // 4. Вызываем resume в движке (универсальный обработчик выполнит решение)
    const updatedContext = await this.workflowService.resume(
      document.workflowInstanceId,
      event,
      enrichedData,
      document.documentType.id,
      branchId,
    );

    // 5. Обновляем контекст в БД
    document.context = updatedContext;
    await this.documentRepo.save(document);

    const currentState = await this.workflowService.getState(
      document.workflowInstanceId,
    );
    if (
      currentState?.status === 'completed' ||
      currentState?.status === 'failed'
    ) {
      await this.tryCompleteParent(document.id);
    }

    return document;
  }

  // -------------------------------------------------------------------------
  // Проверка прав на действие
  // -------------------------------------------------------------------------
  private async checkTaskPermission(
    node: INode,
    context: any,
    user: User,
    event: string,
  ): Promise<void> {
    // Ищем описание решения в availableDecisions
    const decision = node.config?.availableDecisions?.find(
      (d) => d.code === event,
    );
    if (!decision) {
      throw new BadRequestException(
        `Событие "${event}" недоступно на этом этапе`,
      );
    }

    // Если у решения есть allowedRoles, проверяем их
    const allowedRoles: string[] = (decision as any).allowedRoles || [];
    if (allowedRoles.length === 0) {
      // Роли не заданы – разрешено всем аутентифицированным пользователям
      return;
    }

    // Определяем роли пользователя относительно документа
    const userRoles = await this.resolveUserRoles(context, user);
    const hasRole = allowedRoles.some((role) => userRoles.includes(role));
    if (!hasRole) {
      throw new ForbiddenException('У вас нет прав на это действие');
    }
  }

  // -------------------------------------------------------------------------
  // Определение ролей пользователя для документа
  // -------------------------------------------------------------------------
  private async resolveUserRoles(context: any, user: User): Promise<string[]> {
    const roles: string[] = [];

    if (context.authorId === user.PER_NUM) roles.push('author');

    // Найдём UUID руководителя и начальника отдела по их PER_NUM
    const manager = await this.userService.findByPerNum(context.managerId);
    const departmentHead = await this.userService.findByPerNum(
      context.departmentHeadId,
    );

    if (manager && manager.id === user.id) roles.push('manager');
    if (departmentHead && departmentHead.id === user.id)
      roles.push('departmentHead');

    // Проверка заместителей
    if (manager && (await this.userService.isDeputyOf(manager.id, user.id))) {
      roles.push('manager');
    }
    if (
      departmentHead &&
      (await this.userService.isDeputyOf(departmentHead.id, user.id))
    ) {
      roles.push('departmentHead');
    }

    return roles;
  }

  // -------------------------------------------------------------------------
  // Получение документов
  // -------------------------------------------------------------------------
  async findOne(id: string): Promise<Document> {
    const document = await this.documentRepo.findOne({
      where: { id },
      relations: ['documentType', 'author'],
    });
    if (!document) throw new NotFoundException('Документ не найден');
    return document;
  }

  async getMyDocuments(user: User): Promise<Document[]> {
    return this.documentRepo.find({
      relations: {
        author: true,
        documentType: true,
        parentDocument: true,
      },
      where: { author: { PER_NUM: user.PER_NUM } },
    });
  }

  // -------------------------------------------------------------------------
  // Отображение состояния
  // -------------------------------------------------------------------------
  async getDisplayState(documentId: string) {
    const document = await this.findOne(documentId);
    const wfDef = document.documentType
      .workflowDefinition as IWorkflowDefinition;

    // Обогащаем определение метаданными статусов/этапов
    const enrichedDef: IWorkflowDefinition = {
      ...wfDef,
      statusMeta: document.documentType.statusMeta,
      stageMeta: document.documentType.stageMeta,
    };

    return this.workflowService.getDisplayState(
      document.workflowInstanceId,
      enrichedDef,
    );
  }

  async getWorkflowState(documentId: string) {
    const document = await this.findOne(documentId);
    return this.workflowService.getState(document.workflowInstanceId);
  }
  // src/document/document.service.ts

  async tryCompleteParent(childDocumentId: string): Promise<void> {
    const child = await this.documentRepo.findOne({
      where: { id: childDocumentId },
      relations: ['parentDocument'],
    });
    // Нет родителя – нечего завершать
    if (!child?.parentDocumentId) return;

    // Убедимся, что родитель загружен (если вдруг нет – загрузим отдельно)
    if (!child.parentDocument) {
      const parent = await this.documentRepo.findOne({
        where: { id: child.parentDocumentId },
        relations: ['documentType'],
      });
      child.parentDocument = parent ?? undefined;
      if (!child.parentDocument) return;
    }

    const parent = child.parentDocument;

    // Получаем все дочерние документы родителя
    const siblings = await this.documentRepo.find({
      where: { parentDocumentId: parent.id },
    });

    // Проверяем workflow-состояние каждого дочернего
    let allCompleted = true;
    for (const sib of siblings) {
      const state = await this.workflowService.getState(sib.workflowInstanceId);
      if (
        !state ||
        (state.status !== 'completed' && state.status !== 'failed')
      ) {
        allCompleted = false;
        break;
      }
    }

    if (allCompleted) {
      // Все дочерние завершены – отправляем событие родителю
      await this.workflowService.resume(
        parent.workflowInstanceId,
        'all_children_completed',
        {},
        parent.documentType.id,
      );
      // Обновляем контекст родителя в БД
      const parentState = await this.workflowService.getState(
        parent.workflowInstanceId,
      );
      if (parentState) {
        parent.context = parentState.context;
        await this.documentRepo.save(parent);
      }
    }
  }
}
