// src/user-group/user-group.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserGroup } from './entities/user-group.entity';
import { UserGroupService } from './user-group.service';

@Module({
  imports: [TypeOrmModule.forFeature([UserGroup])],
  providers: [UserGroupService],
  exports: [UserGroupService],
})
export class UserGroupModule {}
