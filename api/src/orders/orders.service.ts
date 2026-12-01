import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service.js';
import { GuestCheckoutDto, GuestCheckoutResponseDto } from './orders.dto.js';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  async createGuestCheckout(
    data: GuestCheckoutDto,
  ): Promise<GuestCheckoutResponseDto> {
    // Calculate total amount from items
    const totalAmount = data.items.reduce(
      (sum: number, item: any) => sum + item.price * item.quantity,
      0,
    );

    // Create guest order in database
    const order = await this.prisma.guestOrder.create({
      data: {
        id: uuidv4(),
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phoneNumber: data.phoneNumber,
        address: data.address,
        city: data.city,
        state: data.state,
        pinCode: data.pinCode,
        totalAmount,
        status: 'pending',
        items: {
          create: data.items.map((item: any) => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.price,
          })),
        },
      },
      include: {
        items: true,
      },
    });

    return this.mapToResponseDto(order);
  }

  async getGuestOrder(orderId: string): Promise<GuestCheckoutResponseDto | null> {
    const order = await this.prisma.guestOrder.findUnique({
      where: { id: orderId },
      include: {
        items: true,
      },
    });

    return order ? this.mapToResponseDto(order) : null;
  }

  private mapToResponseDto(order: any): GuestCheckoutResponseDto {
    return {
      id: order.id,
      firstName: order.firstName,
      lastName: order.lastName,
      email: order.email,
      phoneNumber: order.phoneNumber,
      address: order.address,
      city: order.city,
      state: order.state,
      pinCode: order.pinCode,
      totalAmount: order.totalAmount,
      status: order.status,
      createdAt: order.createdAt,
    };
  }
}
