import { Resolver, Mutation, Args, Int, Context } from '@nestjs/graphql';
import { SolutionService } from './solution.service';
import { Solution } from './entities/solution.entity';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { AcceptSolutionInput } from './dto/accept-solution.input';
import { AuthResolver } from 'src/auth/auth.resolver';
import { Request, Response } from 'express';
import { UnauthorizedException, UseGuards } from '@nestjs/common';
import { RolesEnum } from 'src/common/handlers.types';
import { KeycloakAuthGuard } from 'src/auth/keycloak-auth.guard';

@Resolver(() => Solution)
export class SolutionResolver {
  constructor(
    private readonly solutionService: SolutionService,
    private readonly eventEmitter: EventEmitter2,
    private readonly authResolver: AuthResolver,
  ) {}
  @UseGuards(KeycloakAuthGuard)
  @Mutation(() => Boolean)
  async acceptSolution(
    @Args({ name: 'acceptSolutionInput', type: () => AcceptSolutionInput })
    acceptSolutionInput: AcceptSolutionInput,
    @Context() context: { res: Response; req: Request },
  ) {
    //20570, 14534, 19075, 05348
    const [user] = await this.eventEmitter.emitAsync(
      RolesEnum.FIND_DOCUMENT_AUTHOR,
      '20570',
    );
    // const user = await this.authResolver.getUserInfo(context);
    if (!user)
      throw new UnauthorizedException(
        'Сессия истекла, пожалуйста перезагрузите страницу',
      );
    return !!this.solutionService.acceptSolution(acceptSolutionInput, user);
  }
}
