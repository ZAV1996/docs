import { CreateSolutionInput } from './create-solution.input';
import { InputType, Field, Int, PartialType } from '@nestjs/graphql';

@InputType()
export class UpdateSolutionInput extends PartialType(CreateSolutionInput) {
  @Field(() => Int)
  id: number;
}
