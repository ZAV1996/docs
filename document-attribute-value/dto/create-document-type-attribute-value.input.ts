import { InputType, Int, Field } from '@nestjs/graphql';

@InputType()
export class CreateDocumentTypeAttributeValueInput {
  // @Field(() => Int, { description: 'Идентификатор документа' })
  document: number;

  @Field(() => Int, { description: 'Идентификатор поля' })
  attribute: number;

  @Field(() => String, { description: 'Значение поля' }) // GraphQL представит как строку, но в БД это JSON
  value: any; // или Record<string, any>
}
