import { CreateDocumentTypeAttributeInput } from './create-document-attribute.input';
import { InputType, Field, Int, PartialType } from '@nestjs/graphql';

@InputType()
export class UpdateDocumentTypeAttributeInput extends PartialType(
  CreateDocumentTypeAttributeInput,
) {
  @Field(() => Int)
  id: number;
}
