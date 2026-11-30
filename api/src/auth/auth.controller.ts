import { Body, Controller, Get, Post, Res, UseGuards } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Throttle } from '@nestjs/throttler';
import type { Response } from 'express';
import { CurrentAdmin } from './current-admin.decorator.js';
import { LoginDto } from './auth.dto.js';
import { AuthService } from './auth.service.js';
import type { AdminSession } from './auth.types.js';
import { JwtAuthGuard } from './jwt-auth.guard.js';
import { SameOriginGuard } from './same-origin.guard.js';

const SESSION_COOKIE = 'victory_admin_session';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly config: ConfigService,
  ) {}

  @Post('login')
  @UseGuards(SameOriginGuard)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  async login(
    @Res({ passthrough: true }) response: Response,
    @Body() body: LoginDto,
  ) {
    const { token, session } = await this.auth.signIn(
      body.email,
      body.password,
    );
    const secure = this.config.get('NODE_ENV') === 'production';
    response.cookie(SESSION_COOKIE, token, {
      httpOnly: true,
      secure,
      sameSite: secure ? 'none' : 'lax',
      maxAge: 8 * 60 * 60 * 1000,
      path: '/',
    });
    return { user: session };
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  logout(@Res({ passthrough: true }) response: Response) {
    const secure = this.config.get('NODE_ENV') === 'production';
    response.clearCookie(SESSION_COOKIE, {
      httpOnly: true,
      secure,
      sameSite: secure ? 'none' : 'lax',
      path: '/',
    });
    return { status: 'ok' };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async me(@CurrentAdmin() session: AdminSession) {
    return { user: await this.auth.getActiveSession(session) };
  }
}
