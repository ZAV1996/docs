import { Query, Resolver } from '@nestjs/graphql';
import { HierarhyService } from './hierarhy.service';
import { Hierarhy } from './entities/v_emp_hierarhy.entity';
import { qwe } from './types/request';
import { User } from 'src/user/entities/users.entity';

@Resolver()
export class HierarhyResolver {
  constructor(private readonly hierarhyService: HierarhyService) {}
  @Query(() => Boolean)
  async synhronizeUsers() {
    await this.hierarhyService.synchronizeUsers();
    return true;
  }
  @Query(() => [User])
  async getUsers() {
    return await this.hierarhyService.getUser();
  }
}
