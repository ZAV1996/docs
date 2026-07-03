// auth.controller.ts
import { Controller, Get, Query, Req, Res } from '@nestjs/common';
import type { Response } from 'express';
import { AuthService } from './auth.service';
import { Public } from './decorators/public.decorator';

@Public()
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Get('callback')
  async keycloakCallback(
    @Query('code') code: string,
    @Res() res: Response,
    @Query('state') state?: string,
  ) {
    try {
      const tokens = await this.authService.exchangeCodeForTokens(code);

      res.cookie('kc_access_token', tokens.access_token, { httpOnly: true });
      res.cookie('kc_refresh_token', tokens.refresh_token, { httpOnly: true });
      res.redirect(state || process.env.ORIGIN || '');
    } catch (e) {
      console.log(e);
      throw new Error();
    }
  }

  @Get('login')
  async login(@Res() res: Response, @Query('href') href: string) {
    const loginUrl = await this.authService.getKeycloakLoginUrl(href);

    res.redirect(loginUrl);
  }
}
