import { ValidationPipe } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { afterAll, beforeAll, describe, expect, it, jest } from '@jest/globals';
import { hash } from 'bcryptjs';
import type { Server } from 'node:http';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/prisma.service.js';

describe('customer authentication and history (e2e)', () => {
  let app: INestApplication<Server>;
  let origin: string;
  const phone = '+919999999999';
  const password = 'a-long-test-password';
  const orders = jest
    .fn<(query: { where: { phone: string } }) => Promise<unknown[]>>()
    .mockImplementation((query) =>
      Promise.resolve(
        query.where.phone === phone
          ? [
              {
                reference: 'TEST-1',
                placedAt: new Date('2026-01-01'),
                status: 'Delivered',
                total: 250,
                items: [],
              },
            ]
          : [],
      ),
    );

  beforeAll(async () => {
    const passwordHash = await hash(password, 4);
    const module = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService)
      .useValue({
        customer: {
          findUnique: ({ where }: { where: { phone?: string; id?: string } }) =>
            Promise.resolve(
              where.phone === phone || where.id === 'customer-1'
                ? { id: 'customer-1', phone, passwordHash }
                : null,
            ),
          updateMany: () => Promise.resolve({ count: 1 }),
          update: () => Promise.resolve({}),
        },
        customerOrder: { findMany: orders },
      })
      .compile();
    app = module.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    origin = app.get(ConfigService).getOrThrow<string>('STOREFRONT_ORIGIN');
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('requires a customer session and scopes history to its verified phone', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/customer/orders')
      .expect(401);
    await request(app.getHttpServer())
      .post('/api/v1/customer/login')
      .set('Origin', origin)
      .send({ phone: '9999999999', password: 'wrong-password' })
      .expect(401);
    const login = await request(app.getHttpServer())
      .post('/api/v1/customer/login')
      .set('Origin', origin)
      .send({ phone: '9999999999', password })
      .expect(201);
    const cookies = login.headers['set-cookie'];
    expect(cookies).toBeDefined();
    const history = await request(app.getHttpServer())
      .get('/api/v1/customer/orders?phone=+910000000000')
      .set('Cookie', cookies)
      .expect(200);
    expect(history.body).toEqual([
      expect.objectContaining({ reference: 'TEST-1' }),
    ]);
    expect(orders).toHaveBeenCalledWith(
      expect.objectContaining({ where: { phone } }),
    );
    await request(app.getHttpServer())
      .get('/api/v1/admin/products')
      .set('Cookie', cookies)
      .expect(401);
  });
});
