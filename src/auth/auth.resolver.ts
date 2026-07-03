import { Resolver, Query, Mutation, Context } from '@nestjs/graphql';

import { Request, Response } from 'express';
import { KeycloakTokenPayload } from './dto/keycloak.type';
import { AuthService } from './auth.service';
import { KeycloakAuthGuard } from './keycloak-auth.guard';
import { UseGuards } from '@nestjs/common';
import type { GqlContext } from '../app.module';
// import { User } from 'src/user/entities/users.entity';

@Resolver()
export class AuthResolver {
  constructor(private readonly AuthService: AuthService) {}

  @Mutation(() => Boolean)
  async clearCookies(@Context() ctx: GqlContext) {
    const { res } = ctx;
    const cookiesToClear = ['kc_access_token', 'kc_refresh_token'];
    cookiesToClear.forEach((cookieName) => {
      res.clearCookie(cookieName, {
        httpOnly: true,
        sameSite: 'strict',
        path: '/',
      });
    });
    return true;
  }

  @UseGuards(KeycloakAuthGuard)
  @Query(() => KeycloakTokenPayload, { name: 'getUserInfo', nullable: true })
  async getUserInfo(@Context() context: { res: Response; req: Request }) {
    if (!context.req.cookies['kc_access_token']) {
      return null;
    }
    const info = await this.AuthService.getUserInfo(
      context.req.cookies['kc_access_token'],
    );
    return info;
  }
}
