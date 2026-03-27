import { Injectable } from '@nestjs/common';
import { CreateDocumentTypeInput } from './dto/create-document-type.input';
import { UpdateDocumentTypeInput } from './dto/update-document-type.input';
import { DataSource } from 'typeorm';
import { DocumentType } from './entities/document-type.entity';
import { OnEvent } from '@nestjs/event-emitter';
import { PrivateHandlersEnum } from 'src/common/handlers.types';

@Injectable()
export class DocumentTypeService {
  constructor(private readonly dataSource: DataSource) {}

  async getDocumentTypes(relations: string[] = []) {
    return await this.dataSource.manager.find(DocumentType, { relations });
  }

  @OnEvent(PrivateHandlersEnum.FIND_DOCUMENT_TYPE)
  async getDocumentTypeById(
    documentTypeById: number,
    relations: string[] = [],
  ) {
    const documentType = await this.dataSource.manager.findOne(DocumentType, {
      where: {
        id: documentTypeById,
      },
      relations,
    });
    return documentType;
  }
}
