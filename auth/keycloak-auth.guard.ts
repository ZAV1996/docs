import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { Response } from 'express';
import { AuthService } from './auth.service';

@Injectable()
export class KeycloakAuthGuard implements CanActivate {
  constructor(private readonly keycloakAuthService: AuthService) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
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
    return true;
  }
}
