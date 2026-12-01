import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac, randomUUID } from 'node:crypto';
import Razorpay from 'razorpay';
import { PrismaService } from '../prisma.service.js';
import { CreateOrderDto, VerifyPaymentDto } from './payment.dto.js';

@Injectable()
export class PaymentService {
  private razorpay: Razorpay;

  constructor(
    private readonly config: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    const keyId = this.config.get<string>('RAZORPAY_KEY_ID');
    const keySecret = this.config.get<string>('RAZORPAY_KEY_SECRET');

    if (keyId && keySecret && !keyId.startsWith('your_')) {
      this.razorpay = new Razorpay({
        key_id: keyId,
        key_secret: keySecret,
      });
    }
  }

  async createOrder(dto: CreateOrderDto) {
    if (!this.razorpay) {
      throw new BadRequestException(
        'Payment service is not configured. Please contact the store.',
      );
    }

    // Store order in database
    const orderReference = `ORD-${Date.now()}-${randomUUID().slice(0, 8)}`;
    
    const order = await this.prisma.customerOrder.create({
      data: {
        reference: orderReference,
        phone: dto.phone,
        email: dto.email,
        status: 'pending',
        total: dto.total,
        items: {
          create: dto.items.map((item) => ({
            name: item.name,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
          })),
        },
        placedAt: new Date(),
      },
    });

    // Create Razorpay order
    const razorpayOrder = await this.razorpay.orders.create({
      amount: dto.total * 100, // Convert to paise
      currency: 'INR',
      receipt: order.reference,
      notes: {
        customerName: dto.name,
        customerEmail: dto.email,
        customerPhone: dto.phone,
        address: dto.address,
        city: dto.city,
        state: dto.state,
        postalCode: dto.postalCode,
      },
    });

    return {
      orderId: order.id,
      reference: order.reference,
      razorpayOrderId: razorpayOrder.id,
      amount: dto.total,
      currency: 'INR',
      keyId: this.config.get<string>('RAZORPAY_KEY_ID'),
    };
  }

  async verifyPayment(dto: VerifyPaymentDto) {
    if (!this.razorpay) {
      throw new BadRequestException(
        'Payment service is not configured. Please contact the store.',
      );
    }

    // Verify signature
    const expectedSignature = createHmac(
      'sha256',
      this.config.getOrThrow<string>('RAZORPAY_KEY_SECRET'),
    )
      .update(`${dto.orderId}|${dto.paymentId}`)
      .digest('hex');

    if (expectedSignature !== dto.signature) {
      throw new UnauthorizedException('Payment signature verification failed.');
    }

    // Fetch payment details from Razorpay
    const payment = await this.razorpay.payments.fetch(dto.paymentId);

    if (payment.status !== 'captured') {
      throw new BadRequestException('Payment was not successful.');
    }

    // Update order status
    const order = await this.prisma.customerOrder.update({
      where: { id: dto.orderId },
      data: { status: 'confirmed' },
    });

    return {
      success: true,
      orderId: order.id,
      reference: order.reference,
      status: order.status,
    };
  }

  async getOrderStatus(orderId: string) {
    const order = await this.prisma.customerOrder.findUnique({
      where: { id: orderId },
      include: { items: true },
    });

    if (!order) {
      throw new BadRequestException('Order not found.');
    }

    return order;
  }
}
