// auth.controller.ts
import { Controller, Get, Query, Res } from '@nestjs/common';
import { Response } from 'express';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Get('callback')
  async keycloakCallback(@Query('code') code: string, @Res() res: Response) {
    const tokens = await this.authService.exchangeCodeForTokens(code);

    res.cookie('kc_access_token', tokens.access_token, { httpOnly: true });
    res.cookie('kc_refresh_token', tokens.refresh_token, { httpOnly: true });

    res.redirect(process.env.ORIGIN || '');
  }

  @Get('login')
  async login(@Res() res: Response) {
    const loginUrl = await this.authService.getKeycloakLoginUrl();
    res.redirect(loginUrl);
  }
}
