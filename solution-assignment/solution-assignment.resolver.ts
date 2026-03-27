import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { SolutionAssigmentService } from './solution-assignment.service';
import { SolutionAssignment } from './entities/solution-assignment.entity';
import { CreateSolutionAssigmentInput } from './dto/create-solution-assigment.input';
import { UpdateSolutionAssigmentInput } from './dto/update-solution-assigment.input';


export class SolutionAssigmentResolver {
  constructor(
    private readonly solutionAssigmentService: SolutionAssigmentService,
  ) {}

}
