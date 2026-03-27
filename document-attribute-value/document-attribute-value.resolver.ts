import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { DocumentTypeAttributeValueService } from './document-attribute-value.service';
import { DocumentTypeAttributeValue } from './entities/document-attribute-value.entity';
import { CreateDocumentTypeAttributeValueInput } from './dto/create-document-type-attribute-value.input';
import { UpdateDocumentTypeAttributeValueInput } from './dto/update-document-type-attribute-value.input';

@Resolver(() => DocumentTypeAttributeValue)
export class DocumentTypeAttributeValueResolver {
  constructor(
    private readonly documentTypeAttributeValueService: DocumentTypeAttributeValueService,
  ) {}
}
