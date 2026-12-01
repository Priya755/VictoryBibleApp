import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { PrismaModule } from '../prisma.module.js';
import { CustomerController } from './customer.controller.js';
import { CustomerGuard } from './customer.guard.js';
import { CustomerService } from './customer.service.js';

@Module({
  imports: [AuthModule, PrismaModule],
  controllers: [CustomerController],
  providers: [CustomerService, CustomerGuard],
})
export class CustomerModule {}
