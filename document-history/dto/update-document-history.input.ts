import { InputType, Field, Int, PartialType } from '@nestjs/graphql';

@InputType()
export class UpdateDocumentHistoryInput {
  @Field(() => Int)
  id: number;
}
