import { Injectable } from '@nestjs/common';
import { CreateAttributeDocumentTypeMappingInput } from './dto/create-attribute-document-type-mapping.input';
import { UpdateAttributeDocumentTypeMappingInput } from './dto/update-attribute-document-type-mapping.input';

@Injectable()
export class AttributeDocumentTypeMappingService {
  create(createAttributeDocumentTypeMappingInput: CreateAttributeDocumentTypeMappingInput) {
    return 'This action adds a new attributeDocumentTypeMapping';
  }

  findAll() {
    return `This action returns all attributeDocumentTypeMapping`;
  }

  findOne(id: number) {
    return `This action returns a #${id} attributeDocumentTypeMapping`;
  }

  update(id: number, updateAttributeDocumentTypeMappingInput: UpdateAttributeDocumentTypeMappingInput) {
    return `This action updates a #${id} attributeDocumentTypeMapping`;
  }

  remove(id: number) {
    return `This action removes a #${id} attributeDocumentTypeMapping`;
  }
}
