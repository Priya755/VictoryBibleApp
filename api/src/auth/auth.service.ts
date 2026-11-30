import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare } from 'bcryptjs';
import { PrismaService } from '../prisma.service.js';
import type { AdminSession } from './auth.types.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async signIn(
    email: string,
    password: string,
  ): Promise<{ token: string; session: AdminSession }> {
    const user = await this.prisma.adminUser.findUnique({
      where: { email: email.trim().toLowerCase() },
    });

    if (
      !user ||
      !user.isActive ||
      !(await compare(password, user.passwordHash))
    ) {
      throw new UnauthorizedException('Email or password is incorrect');
    }

    const session: AdminSession = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };
    const token = await this.jwt.signAsync(session, { expiresIn: '8h' });
    return { token, session };
  }

  async getActiveSession(session: AdminSession): Promise<AdminSession> {
    const user = await this.prisma.adminUser.findUnique({
      where: { id: session.sub },
      select: { id: true, email: true, role: true, isActive: true },
    });

    if (!user?.isActive)
      throw new UnauthorizedException('This admin account is inactive');
    return { sub: user.id, email: user.email, role: user.role };
  }
}
