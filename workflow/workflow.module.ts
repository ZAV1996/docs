import { Module } from '@nestjs/common';
import { WorkflowService } from './workflow.service';
import { WorkflowResolver } from './workflow.resolver';

@Module({
  providers: [WorkflowResolver, WorkflowService],
})
export class WorkflowModule {}
