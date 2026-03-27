import { Module } from '@nestjs/common';
import { SolutionAssigmentService } from './solution-assignment.service';
import { SolutionAssigmentResolver } from './solution-assignment.resolver';

@Module({
  providers: [SolutionAssigmentResolver, SolutionAssigmentService],
})
export class SolutionAssigmentModule {}
