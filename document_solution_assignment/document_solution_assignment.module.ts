import { Module } from '@nestjs/common';
import { DocumentSolutionAssignmentService } from './document_solution_assignment.service';
import { DocumentSolutionAssignmentResolver } from './document_solution_assignment.resolver';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  providers: [
    DocumentSolutionAssignmentResolver,
    DocumentSolutionAssignmentService,
  ],
  exports: [DocumentSolutionAssignmentService],
  imports: [AuthModule],
})
export class DocumentSolutionAssignmentModule {}
