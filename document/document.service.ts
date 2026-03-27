import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateDocumentInput } from './dto/create-document.input';
import { UpdateDocumentInput } from './dto/update-document.input';
import { DataSource, Not } from 'typeorm';
import { Document } from './entities/document.entity';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { DocumentAttribute } from 'src/document-attribute/entities/document-attribute.entity';
import {
  RolesEnum,
  PrivateHandlersEnum,
  DocumentHandlers,
} from 'src/common/handlers.types';
import { DocumentType } from 'src/document-type/entities/document-type.entity';
import { DocumentHistory } from 'src/document-history/entities/document-history.entity';
import { DocumentTypeAttributeValue } from 'src/document-attribute-value/entities/document-attribute-value.entity';
import { DocumentSolutionAssignment } from 'src/document_solution_assignment/entities/document_solution_assignment.entity';
import { Solution } from 'src/solution/entities/solution.entity';
import { User } from 'src/user/entities/users.entity';
import { Workflow } from 'src/workflow/entities/workflow.entity';
import { AttributeDocumentTypeMapping } from 'src/attribute-document-type-mapping/entities/attribute-document-type-mapping.entity';
import { DocumentTypeAttributeValueService } from 'src/document-attribute-value/document-attribute-value.service';
import { DocumentTypeService } from 'src/document-type/document-type.service';
import { MoveDocumentToStageInput } from './dto/move-document-to-stage';
import { Stage } from 'src/stage/entities/stage.entity';
import { Status, StatusCategory } from 'src/status/entities/status.entity';
export interface ICreateDocumentProps {
  document: Document;
  availableAttributes: AttributeDocumentTypeMapping[];
  createDocumentInput: CreateDocumentInput;
  workflow: Workflow;
}
@Injectable()
export class DocumentService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly eventEmmiter: EventEmitter2,
    private readonly documentArrtService: DocumentTypeAttributeValueService,
    private readonly documentTypeService: DocumentTypeService,
  ) {}

  async findOne(id: number, relations: string[] = []) {
    return await this.dataSource.manager.findOne(Document, {
      where: {
        id,
      },
      relations,
    });
  }

  async getMyDocuments(user: User, relations: string[] = []) {
    return await this.dataSource.manager.find(Document, {
      relations,
      where: {
        author: {
          EMP_ID: user.EMP_ID,
        },
      },
      order: { createdAt: 'DESC' },
    });
  }

  async createDocument(
    createDocumentInput: CreateDocumentInput,
    user: User,
    relations: string[] = [],
  ) {
    // const queryRunner = this.dataSource.createQueryRunner();
    // await queryRunner.connect();
    // await queryRunner.startTransaction();

    const documentType = await this.documentTypeService.getDocumentTypeById(
      createDocumentInput.documentTypeId,
      [
        'attributeMappings.documentAttribute',
        'workflow.stages.assignment.solution',
        'workflow.stages.assignment.moveToStage',
        'workflow.stages.assignment.status',
      ],
    );
    if (!documentType)
      throw new Error(
        'Невозможно создать документ так как не найден тип документа',
      );
    const availableAttributesMapping = documentType.attributeMappings;
    const availableAttributes = availableAttributesMapping;
    if (availableAttributes.length === 0)
      throw new Error(
        'Невозможно создать документ так как не в выбранном типе документа нет ни одного поля',
      );
    const workflow = documentType.workflow;
    const stage = workflow.stages.find((stage) => stage.order === 1);
    if (!stage)
      throw new Error(
        'Невозможно создать документ так как в рабочем процессе типа документа не определен начальный этап',
      );

    const status = await this.dataSource.manager.findOne(Status, {
      where: {
        status_category: StatusCategory.INITIATED,
      },
    });
    if (!status)
      throw new NotFoundException('Не найден начальный статус для документа');

    const _document = new Document();
    _document.documentType = documentType;
    _document.current_stage = stage;
    _document.author = user;
    _document.status = status;
    const document = await this.dataSource.manager.save(_document);
    document.status = status;
    const props = {
      document,
      availableAttributes,
      createDocumentInput,
      workflow,
    } as ICreateDocumentProps;
    const attrs =
      await this.documentArrtService.setDocumentAttriburesValues(props);

    const handler = workflow.stages.find((st) => st.handler)?.handler;

    if (handler) await this.eventEmmiter.emitAsync(handler, document);
    return this.dataSource.manager.findOne(Document, {
      where: {
        id: document.id,
      }, 
      relations,
    });
  }

  async getDocumentsRequiredMySolutions1(
    { EMP_ID, ...user }: User,
    relations: string[],
  ) {
    return await this.dataSource.manager.find(Document, {
      relations,
      where: {
        documentAssignment: {
          assignee: { EMP_ID },
        },
      },
    });
  }

  async getDocumentRequiredMySolutions({ EMP_ID, ...user }: User) {
    const documents = await this.dataSource
      .getRepository(Document)
      .createQueryBuilder('doc')
      .leftJoinAndSelect('doc.documentType', 'dt')
      .leftJoinAndSelect('doc.current_stage', 'cs')
      .leftJoinAndSelect('doc.attributeValues', 'av')
      .leftJoinAndSelect('av.attribute', 'attr')
      .leftJoinAndSelect('doc.author', 'author')
      .innerJoin(
        DocumentSolutionAssignment,
        'dsa',
        'dsa.documentId = doc.id AND dsa.assigneeEMPID = :assigneeEMPID',
        { assigneeEMPID: EMP_ID },
      )
      .where((qb) => {
        const blockingExists = qb
          .subQuery()
          .select('1')
          .from(DocumentSolutionAssignment, 'dsa2')
          .where('dsa2.documentId = doc.id')
          .andWhere('dsa2.assigneeEMPID = :assigneeEMPID', {
            assigneeEMPID: EMP_ID,
          })
          .andWhere('dsa2.allowMultiple = :allowMultiple', {
            allowMultiple: false,
          })
          .andWhere((qb2) => {
            const historyExists = qb2
              .subQuery()
              .select('1')
              .from(DocumentHistory, 'dh')
              .where('dh.documentId = dsa2.documentId')
              .andWhere('dh.userEMPID = dsa2.assigneeEMPID')
              .andWhere('dh.solutionId = dsa2.solutionId')
              .getQuery();
            return `EXISTS (${historyExists})`;
          })
          .getQuery();
        return `NOT EXISTS (${blockingExists})`;
      })
      .getMany();

    return documents;
  }

  async getDocumentsRequiredMySolutions(
    { EMP_ID, ...user }: User,
    relations: string[],
  ) {
    const builder = this.dataSource.manager.createQueryBuilder(
      Document,
      'document',
    );
    builder.leftJoinAndSelect('document.history', 'history');
    builder.leftJoinAndSelect(
      'document.documentAssignment',
      'documentAssignment',
    );
    builder.leftJoinAndSelect('document.current_stage', 'current_stage');
    builder.leftJoinAndSelect('documentAssignment.assignee', 'assignee');
    builder.leftJoinAndSelect('documentAssignment.solution', 'solution');
    builder.leftJoinAndSelect('solution.stage', 'stage');
    builder.leftJoinAndSelect('document.attributeValues', 'attributeValues');
    builder.leftJoinAndSelect('attributeValues.attribute', 'attribute');
    builder.leftJoinAndSelect('document.history', 'dh');

    builder.where('assignee.EMP_ID = :empId', { empId: EMP_ID });
    builder.andWhere('stage.id = current_stage.id');

    builder.andWhere((qb) => {
      const subQuery = qb
        .subQuery()
        .select('1')
        .from('document_attribute_value', 'dav') // укажите реальное имя таблицы
        .innerJoin('document_attributes', 'a', 'a.id = dav.attribute.id')
        .where('dav.document.id = document.id')
        .andWhere('a.attributeName = :authorAttr') // :authorAttr зададим через setParameter
        .andWhere("dav.value #>> '{}' = assignee.PER_NUM")
        .getQuery();
      return 'NOT EXISTS (' + subQuery + ')';
    });

    builder.setParameter('authorAttr', 'Автор');
    // builder.andWhere("attribute.attributeName = 'Автор'");
    // builder.andWhere("attributeValues.value #>> '{}' != assignee.PER_NUM");
    const result = await builder.getMany();

    return result;
  }

  async moveDocumentToStage({ documentId, stageId }: MoveDocumentToStageInput) {
    const document = await this.dataSource.manager.findOne(Document, {
      relations: {
        current_stage: true,
        author: true,
      },
      where: {
        id: documentId,
      },
    });
    if (!document) throw new NotFoundException('Документ не найден');

    const stage = await this.dataSource.manager.findOne(Stage, {
      where: {
        id: stageId,
      },
    });
    if (!stage) throw new NotFoundException('Этап не найден');

    if (stage.id === document.current_stage.id) return document;

    await this.dataSource.manager.save(Document, {
      ...document,
      current_stage: stage,
    });
    const doc = await this.dataSource.manager.findOne(Document, {
      relations: {
        current_stage: true,
        author: true,
      },
      where: {
        id: documentId,
      },
    });
    if (!doc) throw new Error('Ошибка поиска');
    return doc;
  }
}
