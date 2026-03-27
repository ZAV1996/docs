import { Field, InputType, Int } from '@nestjs/graphql';

@InputType()
export class MoveDocumentToStageInput {
  @Field(() => Int)
  documentId: number;

  @Field(() => Int)
  stageId: number;
}
