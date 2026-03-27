import { Injectable, NotFoundException } from '@nestjs/common';
import { Document } from 'src/document/entities/document.entity';
import { User } from 'src/user/entities/users.entity';
import { DataSource, Transaction } from 'typeorm';
import { Solution } from './entities/solution.entity';
import { DocumentHistory } from 'src/document-history/entities/document-history.entity';
import * as bcrypt from 'bcryptjs';
import { DocumentHistoryInput } from 'src/document-history/dto/create-document-history.input';
import { AcceptSolutionInput } from './dto/accept-solution.input';
import { DocumentSolutionAssignment } from 'src/document_solution_assignment/entities/document_solution_assignment.entity';
import { DocumentService } from 'src/document/document.service';
import { DocumentSolutionAssignmentService } from 'src/document_solution_assignment/document_solution_assignment.service';
@Injectable()
export class SolutionService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly documentService: DocumentService,
    private readonly assignmentService: DocumentSolutionAssignmentService,
  ) {}
  // async acceptSolution(
  //   { code, comment, documentId, solutionId }: AcceptSolutionInput,
  //   user: User,
  // ) {
  //   const document = await this.dataSource.manager.findOne(Document, {
  //     where: {
  //       id: documentId,
  //     },
  //     relations: {
  //       attributeValues: {
  //         attribute: true,
  //       },
  //       author: true,
  //       current_stage: true,
  //       documentAssignment: {
  //         assignee: true,
  //       },
  //       history: true,
  //     },
  //   });
  //   if (!document) throw new NotFoundException('Документ не найден');

  //   const solution = await this.dataSource.manager.findOne(
  //     DocumentSolutionAssignment,
  //     {
  //       relations: {
  //         moveToStage: true,
  //         solution: true,
  //       },
  //       where: {
  //         id: solutionId,
  //         document: {
  //           id: documentId,
  //           current_stage: document.current_stage,
  //         },
  //       },
  //     },
  //   );
  //   if (!solution)
  //     throw new NotFoundException(
  //       'На текущем этапе нет такого решения по документу',
  //     );
  //   // Записываем в исторю
  //   const _history = new DocumentHistory();
  //   const metadata = {
  //     ip: '10.80..16.143',
  //     UserAgent: 'Postman',
  //     device: 'p-2495',
  //   };
  //   _history.code_hash = await bcrypt.hashSync(code, 10);
  //   _history.comment = comment;
  //   _history.document = document;
  //   _history.document_hash = await bcrypt.hashSync(
  //     JSON.stringify(document),
  //     10,
  //   );

  //   _history.solution = solution.solution;
  //   _history.solutionDate = new Date();
  //   _history.stage = document.current_stage;
  //   _history.user = user;
  //   _history.metadata = JSON.stringify(metadata);
  //   _history.metadata_hash = await bcrypt.hashSync(
  //     JSON.stringify(document),
  //     10,
  //   );
  //   if (solution.order) {
  //     await this.assignmentService.setDocumentSolutionAssignment(document);
  //   }
  //   if (solution.moveToStage) {
  //     const doc = await this.documentService.moveDocumentToStage({
  //       documentId: document.id,
  //       stageId: solution.moveToStage.id,
  //     });
  //     await this.assignmentService.setDocumentSolutionAssignment(doc);
  //   }
  //   try {
  //     this.dataSource.manager.transaction(async (transaction) => {
  //       return await transaction.save(_history);
  //     });
  //   } catch (e) {
  //     throw new Error(e);
  //   }
  // }
  async acceptSolution(
    { code, comment, documentId, solutionId }: AcceptSolutionInput,
    user: User,
  ) {
    // 1. Получаем документ и текущее назначение решения
    const document = await this.dataSource.manager.findOne(Document, {
      where: { id: documentId },
      relations: {
        author: true,
        status: true,
        current_stage: {
          assignment: {
            status: true,
            moveToStage: true,
            solution: true,
          },
        },
        documentAssignment: { assignee: true },
        // history: true,
      },
    });
    if (!document) throw new NotFoundException('Документ не найден');

    const solution = await this.dataSource.manager.findOne(
      DocumentSolutionAssignment,
      {
        relations: {
          status: true,
          moveToStage: {
            assignment: {
              status: true,
              moveToStage: true,
              solution: true,
            },
          },
          solution: true,
        },
        where: {
          id: solutionId,
          assignee: { EMP_ID: user.EMP_ID },
          document: { id: documentId, current_stage: document.current_stage },
        },
      },
    );
    if (!solution)
      throw new NotFoundException(
        'На текущем этапе нет такого решения по документу',
      );

    // 2. Формируем запись истории
    const history = new DocumentHistory();
    const metadata = {
      ip: '10.80..16.143',
      UserAgent: 'Postman',
      device: 'p-2495',
    };
    history.code_hash = bcrypt.hashSync(code, 10);
    history.comment = comment;
    history.document = document;
    history.document_hash = bcrypt.hashSync(JSON.stringify(document), 10);
    history.solution = solution.solution;
    history.solutionDate = new Date();
    history.stage = document.current_stage;
    history.user = user;
    history.metadata = JSON.stringify(metadata);
    history.metadata_hash = bcrypt.hashSync(JSON.stringify(document), 10);

    // 3. Cохраняем историю, при необходимости переводим этап и создаём следующие назначения
    // Сохраняем историю
    await this.dataSource.manager.save(history);

    if (solution.status) {
      document.status = solution.status;
      await this.dataSource.manager.save(document);
    }

    if (solution.moveToStage) {
      // Переводим документ на следующий этап
      const updatedDocument = await this.dataSource.manager.findOne(Document, {
        where: { id: document.id },
        relations: {
          current_stage: {
            assignment: {
              moveToStage: true,
              solution: true,
            },
          },
          author: true,
        },
      });
      if (!updatedDocument) throw new NotFoundException('Документ не найден');
      const oldStage = updatedDocument.current_stage;
      updatedDocument.current_stage = solution.moveToStage;
      const movedDocument = await this.dataSource.manager.save(updatedDocument);
      if (movedDocument) {
        const assigments = await this.dataSource.manager.find(
          DocumentSolutionAssignment,
          {
            where: {
              document: { id: updatedDocument.id },
              stage: { id: oldStage.id },
            },
          },
        );
        await this.dataSource.manager.delete(
          DocumentSolutionAssignment,
          assigments.map((i) => i.id),
        );
      }
      // Создаём назначения на новом этапе
      return await this.assignmentService.setDocumentSolutionAssignment(
        updatedDocument,
      );
    } else {
      return await this.assignmentService.setDocumentSolutionAssignment(
        document,
      );
    }
  }
}
