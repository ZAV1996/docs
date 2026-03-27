import { CreateDocumentTypeAttributeValueInput } from './create-document-type-attribute-value.input';
import { InputType, Field, Int, PartialType } from '@nestjs/graphql';

@InputType()
export class UpdateDocumentTypeAttributeValueInput extends PartialType(CreateDocumentTypeAttributeValueInput) {
  @Field(() => Int)
  id: number;
}
