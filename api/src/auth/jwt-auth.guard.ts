import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import { PrismaService } from '../prisma.service.js';
import type { AdminSession } from './auth.types.js';
import { SameOriginGuard } from './same-origin.guard.js';

const SESSION_COOKIE = 'victory_admin_session';

type AuthenticatedRequest = Request & { user?: AdminSession };

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly sameOrigin: SameOriginGuard,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();

    if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method)) {
      this.sameOrigin.canActivate(context);
    }

    const cookie = request.headers.cookie
      ?.split(';')
      .map((part) => part.trim())
      .find((part) => part.startsWith(`${SESSION_COOKIE}=`));
    const token = cookie?.slice(SESSION_COOKIE.length + 1);
    if (!token) throw new UnauthorizedException('Sign in is required');

    let session: AdminSession;
    try {
      session = await this.jwt.verifyAsync<AdminSession>(
        decodeURIComponent(token),
      );
    } catch {
      throw new UnauthorizedException('Your session is invalid or has expired');
    }

    const user = await this.prisma.adminUser.findUnique({
      where: { id: session.sub },
      select: { id: true, email: true, role: true, isActive: true },
    });
    if (!user?.isActive)
      throw new UnauthorizedException('This admin account is inactive');

    request.user = { sub: user.id, email: user.email, role: user.role };
    return true;
  }
}
