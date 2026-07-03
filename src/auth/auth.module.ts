import { forwardRef, Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { AuthResolver } from './auth.resolver';
import { UserModule } from '../user/user.module';

@Module({
  providers: [AuthService, AuthResolver],
  controllers: [AuthController],
  exports: [AuthService, AuthResolver],
  imports: [UserModule],
})
export class AuthModule {}
