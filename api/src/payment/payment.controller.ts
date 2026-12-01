import {
  Body,
  Controller,
  Get,
  Header,
  Param,
  Post,
  UseGuards,
  HttpCode,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { SameOriginGuard } from '../auth/same-origin.guard.js';
import { CreateOrderDto, VerifyPaymentDto } from './payment.dto.js';
import { PaymentService } from './payment.service.js';

@Controller('payment')
export class PaymentController {
  constructor(private readonly service: PaymentService) {}

  @Post('order')
  @UseGuards(SameOriginGuard)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @HttpCode(200)
  async createOrder(@Body() body: CreateOrderDto) {
    return this.service.createOrder(body);
  }

  @Post('verify')
  @UseGuards(SameOriginGuard)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @HttpCode(200)
  async verifyPayment(@Body() body: VerifyPaymentDto) {
    return this.service.verifyPayment(body);
  }

  @Get('order/:orderId')
  @Header('Cache-Control', 'no-store')
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  async getOrderStatus(@Param('orderId') orderId: string) {
    return this.service.getOrderStatus(orderId);
  }
}
