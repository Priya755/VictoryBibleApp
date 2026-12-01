import {
  Body,
  Controller,
  Get,
  Header,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Throttle } from '@nestjs/throttler';
import type { Response } from 'express';
import { SameOriginGuard } from '../auth/same-origin.guard.js';
import {
  CustomerOtpRequestDto,
  CustomerOtpVerifyDto,
  CustomerPasswordDto,
  GuestCheckoutDto,
} from './customer.dto.js';
import {
  CUSTOMER_COOKIE,
  CustomerGuard,
  type CustomerRequest,
} from './customer.guard.js';
import { CustomerService } from './customer.service.js';

@Controller('customer')
export class CustomerController {
  constructor(
    private readonly service: CustomerService,
    private readonly config: ConfigService,
  ) {}

  private setCookie(response: Response, token: string) {
    const secure = this.config.get('NODE_ENV') === 'production';
    response.cookie(CUSTOMER_COOKIE, token, {
      httpOnly: true,
      secure,
      sameSite: secure ? 'none' : 'lax',
      maxAge: 8 * 60 * 60 * 1000,
      path: '/',
    });
  }

  @Post('login')
  @UseGuards(SameOriginGuard)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  async login(
    @Body() body: CustomerPasswordDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    this.setCookie(
      response,
      await this.service.loginPassword(body.phone, body.password),
    );
    return { status: 'ok' };
  }

  @Post('otp')
  @UseGuards(SameOriginGuard)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  requestOtp(@Body() body: CustomerOtpRequestDto) {
    return this.service.requestOtp(
      body.phone,
      body.purpose,
      body.firstName,
      body.lastName,
      body.email,
    );
  }

  @Post('otp/verify')
  @UseGuards(SameOriginGuard)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  async verifyOtp(
    @Body() body: CustomerOtpVerifyDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    this.setCookie(
      response,
      await this.service.verifyOtp(
        body.challenge,
        body.code,
        body.password,
        body.firstName,
        body.lastName,
        body.email,
      ),
    );
    return { status: 'ok' };
  }

  @Get('me')
  @Header('Cache-Control', 'no-store')
  @UseGuards(CustomerGuard)
  me(@Req() request: CustomerRequest) {
    return {
      phone: request.customer.phone,
      firstName: request.customer.firstName,
      lastName: request.customer.lastName,
      email: request.customer.email,
    };
  }

  @Get('orders')
  @Header('Cache-Control', 'no-store')
  @UseGuards(CustomerGuard)
  orders(@Req() request: CustomerRequest) {
    return this.service.orders(request.customer.phone);
  }

  @Post('checkout')
  @UseGuards(SameOriginGuard)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  guestCheckout(@Body() body: GuestCheckoutDto) {
    return this.service.createGuestOrder(body);
  }

  @Post('logout')
  @UseGuards(CustomerGuard)
  logout(@Res({ passthrough: true }) response: Response) {
    const secure = this.config.get('NODE_ENV') === 'production';
    response.clearCookie(CUSTOMER_COOKIE, {
      httpOnly: true,
      secure,
      sameSite: secure ? 'none' : 'lax',
      path: '/',
    });
    return { status: 'ok' };
  }
}
