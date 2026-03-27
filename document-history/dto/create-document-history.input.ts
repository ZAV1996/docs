import { InputType, Int, Field } from '@nestjs/graphql';

@InputType()
export class DocumentHistoryInput {
  @Field(() => Int)
  documentId: number;

  @Field(() => Int)
  solutionId: number;

  @Field(() => String, { nullable: true })
  comment: string;

  @Field(() => String)
  code: string;
}
