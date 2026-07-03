import { Resolver, Query, Args, ID, Mutation } from '@nestjs/graphql';
import { UserService } from './user.service';
import { User } from './entities/user.entity';

@Resolver(() => User)
export class UserResolver {
  constructor(private readonly userService: UserService) {}

  @Query(() => User, { name: 'user' })
  async getUser(@Args('id', { type: () => ID }) id: string) {
    return this.userService.findById(id);
  }

  @Query(() => [User], { name: 'users' })
  async getUsers() {
    // временно вернём всех (потом добавим пагинацию)
    return this.userService['userRepo'].find();
  }
  @Mutation(() => User, { name: 'createUser' })
  async createUser(
    @Args('PER_NUM') PER_NUM: string,
    @Args('fullName') fullName: string,
    @Args('email') email: string,
    @Args('EMP_ID', { nullable: true }) EMP_ID?: string,
  ): Promise<User> {
    return this.userService.createOrUpdateFromKeycloak({
      PER_NUM,
      fullName,
      email,
      EMP_ID,
    });
  }
}
