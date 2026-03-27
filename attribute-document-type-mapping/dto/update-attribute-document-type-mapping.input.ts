import { CreateAttributeDocumentTypeMappingInput } from './create-attribute-document-type-mapping.input';
import { InputType, Field, Int, PartialType } from '@nestjs/graphql';

@InputType()
export class UpdateAttributeDocumentTypeMappingInput extends PartialType(CreateAttributeDocumentTypeMappingInput) {
  @Field(() => Int)
  id: number;
}
