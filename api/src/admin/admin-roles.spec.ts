import { ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ExecutionContextHost } from '@nestjs/core/helpers/execution-context-host.js';
import { beforeEach, describe, expect, it } from '@jest/globals';
import { AdminRole } from '../generated/prisma/client.js';
import type { AdminSession } from '../auth/auth.types.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { AdminController } from './admin.controller.js';

type RouteHandler = (...args: never[]) => unknown;

function routeHandler(methodName: keyof AdminController): RouteHandler {
  const handler: unknown = Object.getOwnPropertyDescriptor(
    AdminController.prototype,
    methodName,
  )?.value;
  if (typeof handler !== 'function') {
    throw new Error(`Missing controller handler: ${methodName}`);
  }
  return handler as RouteHandler;
}

describe('admin role permissions', () => {
  let guard: RolesGuard;

  beforeEach(() => {
    guard = new RolesGuard(new Reflector());
  });

  function context(
    handler: RouteHandler,
    role: AdminRole,
  ): ExecutionContextHost {
    const user: AdminSession = {
      sub: 'account-id',
      email: 'admin@example.com',
      role,
    };
    return new ExecutionContextHost([{ user }], AdminController, handler);
  }

  it('lets product name editors view products and update names', () => {
    expect(
      guard.canActivate(
        context(routeHandler('listProducts'), AdminRole.PRODUCT_NAME_EDITOR),
      ),
    ).toBe(true);
    expect(
      guard.canActivate(
        context(
          routeHandler('updateProductName'),
          AdminRole.PRODUCT_NAME_EDITOR,
        ),
      ),
    ).toBe(true);
  });

  it('blocks product name editors from editing other product fields', () => {
    expect(() =>
      guard.canActivate(
        context(routeHandler('updateProduct'), AdminRole.PRODUCT_NAME_EDITOR),
      ),
    ).toThrow(ForbiddenException);
  });

  it('allows admins to use full product editing', () => {
    expect(
      guard.canActivate(
        context(routeHandler('updateProduct'), AdminRole.ADMIN),
      ),
    ).toBe(true);
  });
});
