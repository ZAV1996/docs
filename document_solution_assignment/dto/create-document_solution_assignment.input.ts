import { InputType, Int, Field } from '@nestjs/graphql';

@InputType()
export class CreateDocumentSolutionAssignmentInput {
  @Field(() => Int, { description: 'Example field (placeholder)' })
  exampleField: number;
}
