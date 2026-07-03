// src/document-type/dto/update-document-type.input.ts
import { InputType, Field, ID } from '@nestjs/graphql';
import { JSONScalar } from '../../graphql/scalars/json.scalar';

@InputType()
export class UpdateDocumentTypeInput {
  @Field(() => ID)
  id: string;

  @Field({ nullable: true })
  name?: string;

  @Field({ nullable: true })
  displayName?: string;

  @Field({ nullable: true })
  description?: string;

  @Field(() => JSONScalar, { nullable: true })
  schema?: any;

  @Field(() => JSONScalar, { nullable: true })
  workflowDefinition?: any;

  @Field(() => JSONScalar, { nullable: true })
  statusMeta?: any;

  @Field(() => JSONScalar, { nullable: true })
  stageMeta?: any;

  @Field(() => JSONScalar, { nullable: true })
  uiSchema?: any;
}
