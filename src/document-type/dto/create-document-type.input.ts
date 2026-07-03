// src/document-type/dto/create-document-type.input.ts
import { InputType, Field } from '@nestjs/graphql';
import { JSONScalar } from '../../graphql/scalars/json.scalar';

@InputType()
export class CreateDocumentTypeInput {
  @Field()
  name: string;

  @Field({ nullable: true })
  displayName?: string;

  @Field({ nullable: true })
  description?: string;

  @Field(() => JSONScalar)
  schema: any; // обязательная JSON Schema

  @Field(() => JSONScalar)
  workflowDefinition: any; // обязательное определение рабочего процесса

  @Field(() => JSONScalar, { nullable: true })
  statusMeta?: any;

  @Field(() => JSONScalar, { nullable: true })
  stageMeta?: any;

  @Field(() => JSONScalar, { nullable: true })
  uiSchema?: any;
}
