import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from '@jest/globals';
import { PrismaService } from '../prisma.service.js';
import { CustomerService, normalizePhone } from './customer.service.js';

describe('customer accounts', () => {
  const prisma = {
    customerOtp: {
      updateMany: jest.fn(),
      create: jest.fn(),
      findUnique: jest.fn(),
      deleteMany: jest.fn(),
    },
    customer: {
      create: jest.fn(),
      findUnique: jest.fn(),
      updateMany: jest.fn(),
      update: jest.fn(),
    },
    customerOrder: { findMany: jest.fn() },
  };
  const config = {
    get: (name: string) =>
      ({
        TWILIO_ACCOUNT_SID: 'test-account',
        TWILIO_AUTH_TOKEN: 'test-token',
        TWILIO_MESSAGING_SERVICE_SID: 'test-service',
      })[name],
    getOrThrow: () => 'a-test-secret-at-least-32-characters-long',
  };
  let service: CustomerService;

  beforeEach(async () => {
    jest.resetAllMocks();
    const module = await Test.createTestingModule({
      providers: [
        CustomerService,
        { provide: PrismaService, useValue: prisma },
        { provide: ConfigService, useValue: config },
        {
          provide: JwtService,
          useValue: {
            signAsync: jest
              .fn<() => Promise<string>>()
              .mockResolvedValue('session'),
          },
        },
      ],
    }).compile();
    service = module.get(CustomerService);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('normalizes equivalent Indian phone numbers and rejects invalid numbers', () => {
    expect(normalizePhone('097044 11003')).toBe('+919704411003');
    expect(normalizePhone('+91 97044 11003')).toBe('+919704411003');
    expect(() => normalizePhone('123')).toThrow(BadRequestException);
  });

  it('stores a five-minute challenge without storing the SMS code', async () => {
    prisma.customerOtp.updateMany.mockImplementation(() =>
      Promise.resolve({
        count: 0,
      }),
    );
    prisma.customerOtp.create.mockImplementation(() => Promise.resolve({}));
    prisma.customerOtp.deleteMany.mockImplementation(() =>
      Promise.resolve({
        count: 0,
      }),
    );
    const send = jest
      .spyOn(globalThis, 'fetch')
      .mockImplementation(() =>
        Promise.resolve(new Response('{}', { status: 201 })),
      );

    const result = await service.requestOtp('9704411003', 'register');
    const sent = send.mock.calls[0][1]?.body;
    expect(sent).toBeInstanceOf(URLSearchParams);
    const code = (sent as URLSearchParams).get('Body')?.match(/\b\d{6}\b/)?.[0];
    expect(code).toBeDefined();
    const createCall = prisma.customerOtp.create.mock.calls[0][0] as {
      data: {
        phone: string;
        challenge: string;
        codeHash: string;
        sentAt: Date;
        expiresAt: Date;
      };
    };
    expect(createCall.data.phone).toBe('+919704411003');
    expect(createCall.data.challenge).toBe(result.challenge);
    expect(createCall.data.codeHash).not.toContain(code);
    expect(
      createCall.data.expiresAt.getTime() - createCall.data.sentAt.getTime(),
    ).toBe(300_000);
  });

  it('does not create an account when a code is wrong or already consumed', async () => {
    prisma.customerOtp.updateMany.mockImplementation(() =>
      Promise.resolve({
        count: 1,
      }),
    );
    prisma.customerOtp.findUnique.mockImplementation(() =>
      Promise.resolve({
        purpose: 'register',
        phone: '+919704411003',
      }),
    );
    prisma.customerOtp.deleteMany.mockImplementation(() =>
      Promise.resolve({
        count: 0,
      }),
    );
    await expect(
      service.verifyOtp('challenge', '123456', 'a sufficiently long password'),
    ).rejects.toThrow(UnauthorizedException);
    expect(prisma.customer.create).not.toHaveBeenCalled();
  });

  it('creates an account only after the correct code and cannot reuse it', async () => {
    let active = true;
    let savedHash = '';
    prisma.customerOtp.updateMany.mockImplementation((args) => {
      const { where } = args as { where: { phone?: string } };
      return Promise.resolve({ count: where.phone ? 0 : Number(active) });
    });
    prisma.customerOtp.create.mockImplementation((args) => {
      const { data } = args as { data: { codeHash: string } };
      savedHash = data.codeHash;
      return Promise.resolve({});
    });
    prisma.customerOtp.findUnique.mockImplementation(() =>
      Promise.resolve({ purpose: 'register', phone: '+919704411003' }),
    );
    prisma.customerOtp.deleteMany.mockImplementation((args) => {
      const { where } = args as {
        where: { challenge?: string; codeHash?: string };
      };
      if (!where.challenge) return Promise.resolve({ count: 0 });
      if (active && where.codeHash === savedHash) {
        active = false;
        return Promise.resolve({ count: 1 });
      }
      return Promise.resolve({ count: 0 });
    });
    prisma.customer.create.mockImplementation(() =>
      Promise.resolve({ id: 'customer-1' }),
    );
    const send = jest
      .spyOn(globalThis, 'fetch')
      .mockImplementation(() =>
        Promise.resolve(new Response('{}', { status: 201 })),
      );
    const { challenge } = await service.requestOtp('9704411003', 'register');
    const sent = send.mock.calls[0][1]?.body as URLSearchParams;
    const code = sent.get('Body')?.match(/\b\d{6}\b/)?.[0];
    if (!code) throw new Error('Expected an SMS code');
    const password = 'a sufficiently long password';
    await expect(service.verifyOtp(challenge, code, password)).resolves.toBe(
      'session',
    );
    const createCall = prisma.customer.create.mock.calls[0][0] as {
      data: { phone: string; passwordHash: string };
    };
    expect(createCall.data.phone).toBe('+919704411003');
    expect(createCall.data.passwordHash).not.toContain(password);
    await expect(service.verifyOtp(challenge, code, password)).rejects.toThrow(
      UnauthorizedException,
    );
    expect(prisma.customer.create).toHaveBeenCalledTimes(1);
  });

  it('rejects expired or exhausted challenges before looking up an account', async () => {
    prisma.customerOtp.updateMany.mockImplementation(() =>
      Promise.resolve({
        count: 0,
      }),
    );
    await expect(service.verifyOtp('challenge', '123456', '')).rejects.toThrow(
      UnauthorizedException,
    );
    expect(prisma.customer.findUnique).not.toHaveBeenCalled();
  });

  it('queries purchase history using only the verified account phone', async () => {
    prisma.customerOrder.findMany.mockImplementation(() => Promise.resolve([]));
    await service.orders('+919704411003');
    expect(prisma.customerOrder.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { phone: '+919704411003' },
      }),
    );
  });
});
