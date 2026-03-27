import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { AttributeDocumentTypeMappingService } from './attribute-document-type-mapping.service';
import { AttributeDocumentTypeMapping } from './entities/attribute-document-type-mapping.entity';
import { CreateAttributeDocumentTypeMappingInput } from './dto/create-attribute-document-type-mapping.input';
import { UpdateAttributeDocumentTypeMappingInput } from './dto/update-attribute-document-type-mapping.input';

@Resolver(() => AttributeDocumentTypeMapping)
export class AttributeDocumentTypeMappingResolver {
  constructor(private readonly attributeDocumentTypeMappingService: AttributeDocumentTypeMappingService) {}

  @Mutation(() => AttributeDocumentTypeMapping)
  createAttributeDocumentTypeMapping(@Args('createAttributeDocumentTypeMappingInput') createAttributeDocumentTypeMappingInput: CreateAttributeDocumentTypeMappingInput) {
    return this.attributeDocumentTypeMappingService.create(createAttributeDocumentTypeMappingInput);
  }

  @Query(() => [AttributeDocumentTypeMapping], { name: 'attributeDocumentTypeMapping' })
  findAll() {
    return this.attributeDocumentTypeMappingService.findAll();
  }

  @Query(() => AttributeDocumentTypeMapping, { name: 'attributeDocumentTypeMapping' })
  findOne(@Args('id', { type: () => Int }) id: number) {
    return this.attributeDocumentTypeMappingService.findOne(id);
  }

  @Mutation(() => AttributeDocumentTypeMapping)
  updateAttributeDocumentTypeMapping(@Args('updateAttributeDocumentTypeMappingInput') updateAttributeDocumentTypeMappingInput: UpdateAttributeDocumentTypeMappingInput) {
    return this.attributeDocumentTypeMappingService.update(updateAttributeDocumentTypeMappingInput.id, updateAttributeDocumentTypeMappingInput);
  }

  @Mutation(() => AttributeDocumentTypeMapping)
  removeAttributeDocumentTypeMapping(@Args('id', { type: () => Int }) id: number) {
    return this.attributeDocumentTypeMappingService.remove(id);
  }
}
