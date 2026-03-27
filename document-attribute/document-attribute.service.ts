import { Injectable } from '@nestjs/common';
import { CreateDocumentTypeAttributeInput } from './dto/create-document-attribute.input';
import { UpdateDocumentTypeAttributeInput } from './dto/update-document-attribute.input';
import { DataSource } from 'typeorm';
import { DocumentAttribute } from './entities/document-attribute.entity';
import { OnEvent } from '@nestjs/event-emitter';
import { DocumentType } from 'src/document-type/entities/document-type.entity';

@Injectable()
export class DocumentTypeAttributeService {
  constructor(private readonly dataSource: DataSource) {}
  @OnEvent('get.documentType.attributes')
  async getDocumentTypeAttibutes(
    documemtTypeId: number,
    relations: string[] = [],
  ) {
    return await this.dataSource.manager.find(DocumentAttribute, {
      where: {
        typeMappings: {
          documentType: { id: documemtTypeId },
        },
      },
      relations,
      order: {
        order: 'ASC',
      },
    });
  }
}
