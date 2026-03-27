import { Module } from '@nestjs/common';
import { UserAttributesService } from './user-attributes.service';
import { UserAttributesResolver } from './user-attributes.resolver';

@Module({
  providers: [UserAttributesResolver, UserAttributesService],
})
export class UserAttributesModule {}
