import { InputType, Int, Field } from '@nestjs/graphql';

@InputType()
export class CreateSolutionInput {
  @Field(() => Int, { description: 'Example field (placeholder)' })
  exampleField: number;
}
