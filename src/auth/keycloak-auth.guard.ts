import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { Response } from 'express';
import { AuthService } from './auth.service';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from './decorators/public.decorator';
import { UserService } from '../user/user.service'; // <-- импорт

@Injectable()
export class KeycloakAuthGuard implements CanActivate {
  constructor(
    private readonly keycloakAuthService: AuthService,
    private reflector: Reflector,
    private readonly userService: UserService, // <-- добавили
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    const gqlContext = GqlExecutionContext.create(context);
    const req = gqlContext.getContext().req;
    const res: Response = gqlContext.getContext().res;
    const accessToken = req.cookies['kc_access_token'];
    const refreshToken = req.cookies['kc_refresh_token'];

    if (!refreshToken) {
      throw new Error('Authentication required');
    } else {
      const refreshTokenInfo =
        await this.keycloakAuthService.validateToken(refreshToken);
      if (!refreshTokenInfo.active)
        throw new UnauthorizedException('Authentication required');
    }

    if (accessToken) {
      const tokenInfo =
        await this.keycloakAuthService.validateToken(accessToken);
      if (!tokenInfo.active) {
        const newAccessToken =
          await this.keycloakAuthService.refreshAccessToken(refreshToken);
        res.cookie('kc_access_token', newAccessToken.access_token, {
          httpOnly: true,
        });
        req.cookies.kc_access_token = newAccessToken.access_token;
      }
    } else {
      const newAccessToken =
        await this.keycloakAuthService.refreshAccessToken(refreshToken);
      res.cookie('kc_access_token', newAccessToken.access_token, {
        httpOnly: true,
      });
      req.cookies.kc_access_token = newAccessToken.access_token;
    }

    // ====== НОВЫЙ БЛОК ======
    // Берём актуальный accessToken из куки (он гарантированно есть)
    const currentAccessToken = req.cookies['kc_access_token'];
    const payload =
      await this.keycloakAuthService.getUserFromToken(currentAccessToken);
    const user = await this.userService.findByPerNum(payload.PER_NUM);
    req.user = user; // сохраняем пользователя в запрос
    // ========================

    return true;
  }
}
