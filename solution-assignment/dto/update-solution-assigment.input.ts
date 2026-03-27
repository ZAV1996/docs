import { CreateSolutionAssigmentInput } from './create-solution-assigment.input';
import { InputType, Field, Int, PartialType } from '@nestjs/graphql';

@InputType()
export class UpdateSolutionAssigmentInput extends PartialType(CreateSolutionAssigmentInput) {
  @Field(() => Int)
  id: number;
}
