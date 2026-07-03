import { InputType, Field, ID } from '@nestjs/graphql';
import { JSONScalar } from '../../graphql/scalars/json.scalar';

@InputType()
export class SendEventInput {
  @Field(() => ID)
  documentId: string;

  @Field()
  event: string;

  @Field(() => JSONScalar, { nullable: true })
  eventData?: any;

  @Field({ nullable: true })
  branchId?: string;
}
