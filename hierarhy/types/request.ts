import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Hierarhy } from '../entities/v_emp_hierarhy.entity';

@ObjectType()
export class qwe {
  @Field(() => Int)
  count: number;

  @Field(() => [Hierarhy])
  hierarhy: Hierarhy[];
}
