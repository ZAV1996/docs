// src/document/dto/create-document.input.ts
import { InputType, Field } from '@nestjs/graphql';
import { JSONScalar } from '../../graphql/scalars/json.scalar';

@InputType()
export class CreateDocumentInput {
  @Field()
  typeName: string; // имя типа документа (например "Отгул")

  @Field(() => JSONScalar)
  context: any; // контекст документа (соответствует JSON Schema типа)
}
