import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { UserAttributesService } from './user-attributes.service';
import { UserAttributes } from './entities/user-attribute.entity';
import { CreateUserAttributeInput } from './dto/create-user-attribute.input';
import { UpdateUserAttributeInput } from './dto/update-user-attribute.input';

@Resolver(() => UserAttributes)
export class UserAttributesResolver {
  constructor(private readonly userAttributesService: UserAttributesService) {}
}
