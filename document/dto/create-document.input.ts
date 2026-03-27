import { InputType, Int, Field } from '@nestjs/graphql';
import { CreateDocumentTypeAttributeValueInput } from 'src/document-attribute-value/dto/create-document-type-attribute-value.input';

@InputType()
export class CreateDocumentInput {
  @Field(() => Int)
  documentTypeId: number;

  @Field(() => [CreateDocumentTypeAttributeValueInput])
  attributes: [CreateDocumentTypeAttributeValueInput];
}
