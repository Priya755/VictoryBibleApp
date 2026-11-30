import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import type { AdminSession } from './auth.types.js';

type AuthenticatedRequest = Request & { user: AdminSession };

export const CurrentAdmin = createParamDecorator(
  (_data: unknown, context: ExecutionContext): AdminSession =>
    context.switchToHttp().getRequest<AuthenticatedRequest>().user,
);
