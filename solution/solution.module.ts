import { Module } from '@nestjs/common';
import { SolutionService } from './solution.service';
import { SolutionResolver } from './solution.resolver';
import { DocumentModule } from 'src/document/document.module';
import { DocumentSolutionAssignmentModule } from 'src/document_solution_assignment/document_solution_assignment.module';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  providers: [SolutionResolver, SolutionService],
  imports: [DocumentModule, DocumentSolutionAssignmentModule, AuthModule],
})
export class SolutionModule {}
