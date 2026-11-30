import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';

@Injectable()
export class SameOriginGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const origin = request.get('origin');
    const expectedOrigin = this.config.getOrThrow<string>('STOREFRONT_ORIGIN');

    if (origin !== expectedOrigin) {
      throw new ForbiddenException('Request origin is not allowed');
    }

    return true;
  }
}
