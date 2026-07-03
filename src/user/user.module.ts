// src/user/user.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { UserService } from './user.service';
import { UserSyncService } from './user-sync.service';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  providers: [UserService, UserSyncService],
  exports: [UserService, UserSyncService],
})
export class UserModule {}
