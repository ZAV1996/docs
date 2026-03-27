import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { UserService } from './user.service';
import { User } from './entities/users.entity';
import { CreateUserInput } from './dto/create-user.input';
import { UpdateUserInput } from './dto/update-user.input';
import { OnEvent } from '@nestjs/event-emitter';
import { RolesEnum } from 'src/common/handlers.types';
import { Get } from '@nestjs/common';

@Resolver(() => User)
export class UserResolver {
  constructor(private readonly userService: UserService) {}

  @Query(() => User)
  async getDepartmentBoss() {
    return this.userService.getDepartmentBoss('20570');
  }
}
