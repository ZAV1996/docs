import { CreateStageInput } from './create-stage.input';
import { InputType, Field, Int, PartialType } from '@nestjs/graphql';

@InputType()
export class UpdateStageInput extends PartialType(CreateStageInput) {
  @Field(() => Int)
  id: number;
}
