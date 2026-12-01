import {
  BadRequestException,
  ConflictException,
  HttpException,
  HttpStatus,
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { compare, hash } from 'bcryptjs';
import { createHmac, randomInt, randomUUID } from 'node:crypto';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma.service.js';
import { customerSecret } from './customer.guard.js';

const OTP_DURATION = 5 * 60_000;
const OTP_COOLDOWN = 60_000;
const OTP_ATTEMPTS = 5;
const LOGIN_WINDOW = 15 * 60_000;

export function normalizePhone(input: string): string {
  const cleaned = input.trim().replace(/[\s()-]/g, '');
  const local = /^0\d{10}$/.test(cleaned) ? cleaned.slice(1) : cleaned;
  const number = /^\d{10}$/.test(local) ? `+91${local}` : local;
  if (!/^\+[1-9]\d{7,14}$/.test(number)) {
    throw new BadRequestException(
      'Enter a valid phone number, including the country code for numbers outside India.',
    );
  }
  if (number.startsWith('+91') && !/^\+91\d{10}$/.test(number)) {
    throw new BadRequestException(
      'Enter a valid 10-digit Indian phone number.',
    );
  }
  return number;
}

@Injectable()
export class CustomerService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly jwt: JwtService,
  ) {}

  private codeHash(challenge: string, code: string): string {
    return createHmac('sha256', this.config.getOrThrow<string>('JWT_SECRET'))
      .update(`customer-otp:${challenge}:${code}`)
      .digest('hex');
  }

  private async sendOtp(phone: string, code: string) {
    const account = this.config.get<string>('TWILIO_ACCOUNT_SID');
    const token = this.config.get<string>('TWILIO_AUTH_TOKEN');
    const sender = this.config.get<string>('TWILIO_MESSAGING_SERVICE_SID');
    if (!account || !token || !sender)
      throw new ServiceUnavailableException(
        'SMS sign-in is not configured. Please contact the store.',
      );
    let response: Response;
    try {
      response = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(account)}/Messages.json`,
        {
          method: 'POST',
          headers: {
            Authorization: `Basic ${Buffer.from(`${account}:${token}`).toString('base64')}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: new URLSearchParams({
            To: phone,
            MessagingServiceSid: sender,
            Body: `Your Victory Bible Store verification code is ${code}. It expires in 5 minutes.`,
          }),
          signal: AbortSignal.timeout(10_000),
        },
      );
    } catch {
      throw new ServiceUnavailableException(
        'Could not reach the SMS provider. Please try again later.',
      );
    }
    if (!response.ok)
      throw new ServiceUnavailableException(
        'SMS verification is unavailable. Please try again later.',
      );
  }

  async requestOtp(
    phoneInput: string,
    purpose: 'register' | 'login',
    firstName?: string,
    lastName?: string,
    email?: string,
  ) {
    const phone = normalizePhone(phoneInput);
    const now = new Date();
    await this.prisma.customerOtp.deleteMany({
      where: { expiresAt: { lte: now } },
    });
    const challenge = randomUUID();
    const code = randomInt(0, 1_000_000).toString().padStart(6, '0');
    const values = {
      challenge,
      codeHash: this.codeHash(challenge, code),
      purpose,
      sentAt: now,
      expiresAt: new Date(now.getTime() + OTP_DURATION),
      attempts: 0,
      firstName: firstName || null,
      lastName: lastName || null,
      email: email || null,
    };
    const changed = await this.prisma.customerOtp.updateMany({
      where: { phone, sentAt: { lte: new Date(now.getTime() - OTP_COOLDOWN) } },
      data: values,
    });
    if (!changed.count) {
      try {
        await this.prisma.customerOtp.create({ data: { phone, ...values } });
      } catch (error) {
        if (
          error instanceof Prisma.PrismaClientKnownRequestError &&
          error.code === 'P2002'
        ) {
          throw new HttpException(
            'Please wait a minute before requesting another code.',
            HttpStatus.TOO_MANY_REQUESTS,
          );
        }
        throw error;
      }
    }
    try {
      await this.sendOtp(phone, code);
    } catch (error) {
      await this.prisma.customerOtp.deleteMany({ where: { phone, challenge } });
      throw error;
    }
    return { challenge, expiresAt: values.expiresAt.toISOString() };
  }

  private async session(id: string) {
    return this.jwt.signAsync(
      { sub: id },
      {
        secret: customerSecret(this.config),
        audience: 'customer',
        expiresIn: '8h',
      },
    );
  }

  async loginPassword(phoneInput: string, password: string) {
    const phone = normalizePhone(phoneInput);
    const customer = await this.prisma.customer.findUnique({
      where: { phone },
    });
    if (!customer || Buffer.byteLength(password, 'utf8') > 72) {
      throw new UnauthorizedException('Phone number or password is incorrect.');
    }
    const now = new Date();
    await this.prisma.customer.updateMany({
      where: {
        id: customer.id,
        OR: [
          { loginWindowAt: null },
          { loginWindowAt: { lte: new Date(now.getTime() - LOGIN_WINDOW) } },
        ],
      },
      data: { loginWindowAt: now, loginAttempts: 0 },
    });
    const attempt = await this.prisma.customer.updateMany({
      where: { id: customer.id, loginAttempts: { lt: 10 } },
      data: { loginAttempts: { increment: 1 } },
    });
    if (!attempt.count)
      throw new HttpException(
        'Too many sign-in attempts. Try again later or use an SMS code.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    if (!(await compare(password, customer.passwordHash))) {
      throw new UnauthorizedException('Phone number or password is incorrect.');
    }
    await this.prisma.customer.update({
      where: { id: customer.id },
      data: { loginAttempts: 0, loginWindowAt: null },
    });
    return this.session(customer.id);
  }

  async verifyOtp(challenge: string, code: string, password: string, firstName?: string, lastName?: string, email?: string) {
    const now = new Date();
    const attempt = await this.prisma.customerOtp.updateMany({
      where: {
        challenge,
        expiresAt: { gt: now },
        attempts: { lt: OTP_ATTEMPTS },
      },
      data: { attempts: { increment: 1 } },
    });
    if (!attempt.count)
      throw new UnauthorizedException(
        'The code has expired or too many attempts were made. Request a new code.',
      );
    const otp = await this.prisma.customerOtp.findUnique({
      where: { challenge },
    });
    if (!otp)
      throw new UnauthorizedException(
        'The code has expired. Request a new code.',
      );
    if (
      otp.purpose === 'register' &&
      (password.length < 12 || Buffer.byteLength(password, 'utf8') > 72)
    ) {
      throw new BadRequestException(
        'Password must be at least 12 characters and no more than 72 bytes.',
      );
    }
    const consumed = await this.prisma.customerOtp.deleteMany({
      where: {
        challenge,
        codeHash: this.codeHash(challenge, code),
        expiresAt: { gt: new Date() },
      },
    });
    if (!consumed.count)
      throw new UnauthorizedException('The code is incorrect or has expired.');
    if (otp.purpose === 'register') {
      const passwordHash = await hash(password, 12);
      try {
        const customer = await this.prisma.customer.create({
          data: {
            phone: otp.phone,
            passwordHash,
            firstName: firstName || otp.firstName,
            lastName: lastName || otp.lastName,
            email: email || otp.email,
          },
        });
        return this.session(customer.id);
      } catch (error) {
        if (
          error instanceof Prisma.PrismaClientKnownRequestError &&
          error.code === 'P2002'
        ) {
          throw new ConflictException(
            'An account already exists for this phone number. Please sign in.',
          );
        }
        throw error;
      }
    }
    const customer = await this.prisma.customer.findUnique({
      where: { phone: otp.phone },
    });
    if (!customer)
      throw new UnauthorizedException(
        'No account found. Please create an account first.',
      );
    return this.session(customer.id);
  }

  async orders(phone: string) {
    return this.prisma.customerOrder.findMany({
      where: { phone },
      select: {
        id: true,
        reference: true,
        placedAt: true,
        status: true,
        total: true,
        items: { select: { name: true, quantity: true, unitPrice: true } },
      },
      orderBy: { placedAt: 'desc' },
    });
  }

  async createGuestOrder(input: any) {
    const reference = `ORD-${Date.now()}`;
    const normalizedPhone = normalizePhone(input.phone);
    const total = input.items.reduce(
      (sum: number, item: any) => sum + item.price * item.quantity,
      0,
    );

    if (total <= 0) {
      throw new BadRequestException('Order total must be greater than 0');
    }

    const order = await this.prisma.customerOrder.create({
      data: {
        reference,
        phone: normalizedPhone,
        email: input.email,
        placedAt: new Date(),
        status: 'pending',
        total,
        items: {
          create: input.items.map((item: any) => ({
            name: item.name,
            quantity: item.quantity,
            unitPrice: item.price,
          })),
        },
      },
      select: {
        id: true,
        reference: true,
        total: true,
        items: { select: { name: true, quantity: true, unitPrice: true } },
      },
    });

    return order;
  }
}
