import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller.js';
import { PrismaService } from './prisma.service.js';

describe('AppController', () => {
  let appController: AppController;
  const prismaService = {
    $queryRaw: jest
      .fn<() => Promise<unknown>>()
      .mockResolvedValue([{ '?column?': 1 }]),
  };

  beforeEach(async () => {
    prismaService.$queryRaw.mockClear();
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [{ provide: PrismaService, useValue: prismaService }],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  it('reports liveness without querying the database', () => {
    expect(appController.getLiveness()).toEqual({ status: 'ok' });
    expect(prismaService.$queryRaw).not.toHaveBeenCalled();
  });

  it('checks database connectivity for readiness', async () => {
    await expect(appController.getReadiness()).resolves.toEqual({
      status: 'ok',
      database: 'ok',
    });
    expect(prismaService.$queryRaw).toHaveBeenCalledTimes(1);
  });
});
