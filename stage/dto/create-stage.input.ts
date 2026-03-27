import { InputType, Int, Field } from '@nestjs/graphql';

@InputType()
export class CreateStageInput {
  @Field(() => Int, { description: 'Example field (placeholder)' })
  exampleField: number;
}
