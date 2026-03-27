import { ForbiddenException, Injectable } from '@nestjs/common';
import { CreateDocumentTypeAttributeValueInput } from './dto/create-document-type-attribute-value.input';
import { UpdateDocumentTypeAttributeValueInput } from './dto/update-document-type-attribute-value.input';
import { DataSource, QueryRunner } from 'typeorm';
import { DocumentTypeAttributeValue } from './entities/document-attribute-value.entity';
import { EventEmitter2, OnEvent } from '@nestjs/event-emitter';
import { Document } from 'src/document/entities/document.entity';
import { DocumentAttribute } from 'src/document-attribute/entities/document-attribute.entity';
import { PrivateHandlersEnum } from 'src/common/handlers.types';
import { CreateDocumentInput } from 'src/document/dto/create-document.input';
import { ICreateDocumentProps } from 'src/document/document.service';
import { AttributeType } from 'src/document-attribute/entities/attribute-type.enum';

@Injectable()
export class DocumentTypeAttributeValueService {
  constructor(
    private readonly dataSource: DataSource,
    private readonly eventEmiter: EventEmitter2,
  ) {}

  async сreateDocumentTypeAttributeValue({
    attribute,
    document,
    value,
  }: CreateDocumentTypeAttributeValueInput) {
    const _document = await this.dataSource.manager.findOne(Document, {
      where: { id: document },
    });
    if (!_document)
      throw new ForbiddenException(
        'Невозможно присвоить значение аттрибуту, так как не найден документ',
      );
    const _attributes = (
      await this.eventEmiter.emitAsync(
        'get.documentType.attributes',
        _document.documentType.id,
        ['documentType'],
      )
    )[0] as DocumentAttribute[];
    if (!_attributes)
      throw new ForbiddenException(
        'Невозможно присвоить значение аттрибуту, так как не аттрибут не найден',
      );
    if (!_attributes.some((attr) => attr.id === attribute))
      throw new ForbiddenException(
        `Невозможно присвоить значение аттрибуту, так как в типе документа ${_document.documentType.title} нет аттрубута с id ${attribute}`,
      );
    const _value = this.dataSource.manager.create(
      CreateDocumentTypeAttributeValueInput,
      { attribute, document, value },
    );
    return await this.dataSource.manager.save(_value);
  }

  async setDocumentAttriburesValues({
    availableAttributes,
    createDocumentInput,
    document,
  }: ICreateDocumentProps) {
    const fields: DocumentTypeAttributeValue[] = [];
    const isRequiredArributes = availableAttributes.filter(
      (attr) => attr.required,
    );
    for (const attr of isRequiredArributes) {
      if (
        !createDocumentInput.attributes.some(
          (attibute) => attibute.attribute === attr.documentAttribute.id,
        )
      ) {
        throw new ForbiddenException(
          `Поле '${attr.documentAttribute.attributeName}' является обязательным`,
        );
      }
    }
    for (const attr of availableAttributes) {
      const input = createDocumentInput.attributes.find(
        (a) => a.attribute === attr.documentAttribute.id,
      );
      if (input) {
        const field = new DocumentTypeAttributeValue();
        field.attribute = attr.documentAttribute;
        field.value = input.value;
        field.document = document;
        fields.push(field);
      }
    }
    return await this.dataSource.manager.save(fields);
  }
}
