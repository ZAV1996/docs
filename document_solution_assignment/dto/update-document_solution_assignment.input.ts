import { CreateDocumentSolutionAssignmentInput } from './create-document_solution_assignment.input';
import { InputType, Field, Int, PartialType } from '@nestjs/graphql';

@InputType()
export class UpdateDocumentSolutionAssignmentInput extends PartialType(CreateDocumentSolutionAssignmentInput) {
  @Field(() => Int)
  id: number;
}
