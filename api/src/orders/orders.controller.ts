import { Controller, Post, Get, Body, Param } from '@nestjs/common';
import { OrdersService } from './orders.service.js';
import { GuestCheckoutDto, GuestCheckoutResponseDto } from './orders.dto.js';

@Controller('orders')
export class OrdersController {
  constructor(private ordersService: OrdersService) {}

  @Post('guest-checkout')
  async createGuestCheckout(
    @Body() data: GuestCheckoutDto,
  ): Promise<GuestCheckoutResponseDto> {
    return this.ordersService.createGuestCheckout(data);
  }

  @Get(':orderId')
  async getOrder(@Param('orderId') orderId: string): Promise<GuestCheckoutResponseDto | null> {
    return this.ordersService.getGuestOrder(orderId);
  }
}
