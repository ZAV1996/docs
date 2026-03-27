import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { StageService } from './stage.service';
import { Stage } from './entities/stage.entity';
import { CreateStageInput } from './dto/create-stage.input';
import { UpdateStageInput } from './dto/update-stage.input';

@Resolver(() => Stage)
export class StageResolver {
  constructor(private readonly stageService: StageService) {}
}
