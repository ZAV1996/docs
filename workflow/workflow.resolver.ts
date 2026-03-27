import { Resolver } from '@nestjs/graphql';
import { WorkflowService } from './workflow.service';
import { Workflow } from './entities/workflow.entity';

@Resolver(() => Workflow)
export class WorkflowResolver {
  constructor(private readonly workflowService: WorkflowService) {}
}
