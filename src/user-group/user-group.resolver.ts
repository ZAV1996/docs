import { Resolver } from '@nestjs/graphql';
import { UserGroupService } from './user-group.service';

@Resolver()
export class UserGroupResolver {
  constructor(private readonly userGroupService: UserGroupService) {}
}
