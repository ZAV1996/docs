import { InputType, Int, Field } from '@nestjs/graphql';

@InputType()
export class CreateSolutionAssigmentInput {
  @Field(() => Int, { description: 'Example field (placeholder)' })
  exampleField: number;
}
