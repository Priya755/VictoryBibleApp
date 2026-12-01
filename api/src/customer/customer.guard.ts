import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { createHmac } from 'node:crypto';
import type { Request } from 'express';
import { PrismaService } from '../prisma.service.js';
import { SameOriginGuard } from '../auth/same-origin.guard.js';

export const CUSTOMER_COOKIE = 'victory_customer_session';

export function customerSecret(config: ConfigService): string {
  return createHmac('sha256', config.getOrThrow<string>('JWT_SECRET'))
    .update('victory-customer-session-v1')
    .digest('hex');
}

export type CustomerRequest = Request & {
  customer: { id: string; phone: string; firstName: string | null; lastName: string | null; email: string | null };
};

@Injectable()
export class CustomerGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
    private readonly sameOrigin: SameOriginGuard,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<CustomerRequest>();
    if (!['GET', 'HEAD', 'OPTIONS'].includes(request.method))
      this.sameOrigin.canActivate(context);
    const cookie = request.headers.cookie
      ?.split(';')
      .map((part) => part.trim())
      .find((part) => part.startsWith(`${CUSTOMER_COOKIE}=`));
    if (!cookie) throw new UnauthorizedException('Sign in is required');
    let payload: { sub: string };
    try {
      payload = await this.jwt.verifyAsync<{ sub: string }>(
        decodeURIComponent(cookie.slice(CUSTOMER_COOKIE.length + 1)),
        { secret: customerSecret(this.config), audience: 'customer' },
      );
    } catch {
      throw new UnauthorizedException('Your session is invalid or has expired');
    }
    const customer = await this.prisma.customer.findUnique({
      where: { id: payload.sub },
      select: { id: true, phone: true, firstName: true, lastName: true, email: true },
    });
    if (!customer) throw new UnauthorizedException('Sign in is required');
    request.customer = customer;
    return true;
  }
}
