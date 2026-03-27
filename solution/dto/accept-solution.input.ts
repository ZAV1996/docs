import { Field, InputType, Int } from '@nestjs/graphql';

@InputType()
export class AcceptSolutionInput {
  @Field(() => Int)
  solutionId: number;

  @Field(() => Int)
  documentId: number;

  @Field(() => String, { nullable: true })
  comment: string;

  @Field(() => String)
  code: string;
}
