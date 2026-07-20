import { Injectable, Inject, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as crypto from 'crypto';
import { RoleEnum } from '@prisma/client';
import { IUserRepository, USER_REPOSITORY } from '../domain/user.repository';
import { ISessionRepository, SESSION_REPOSITORY } from '../domain/session.repository';
import { IRefreshTokenRepository, REFRESH_TOKEN_REPOSITORY } from '../domain/refresh-token.repository';
import { IPasswordService, PASSWORD_SERVICE } from '../domain/password.service';
import { IAuthService, AuthResult, TokenPair } from '../domain/auth.service';

@Injectable()
export class AuthApplicationService implements IAuthService {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepo: IUserRepository,
    @Inject(SESSION_REPOSITORY)
    private readonly sessionRepo: ISessionRepository,
    @Inject(REFRESH_TOKEN_REPOSITORY)
    private readonly refreshTokenRepo: IRefreshTokenRepository,
    @Inject(PASSWORD_SERVICE)
    private readonly passwordService: IPasswordService,
    private readonly jwtService: JwtService,
  ) {}

  async login(
    email: string,
    password: string,
    ipAddress?: string,
    userAgent?: string,
  ): Promise<AuthResult> {
    const user = await this.userRepo.findByEmail(email);
    if (!user || !user.isActive) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isValid = await this.passwordService.compare(password, user.passwordHash);
    if (!isValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const tokens = await this.generateTokens(user.id, user.email, user.role);

    await this.sessionRepo.create({
      userId: user.id,
      token: tokens.accessToken,
      ipAddress,
      userAgent,
      expiresAt: new Date(Date.now() + 15 * 60 * 1000),
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName,
      },
      tokens,
    };
  }

  async register(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
  }): Promise<AuthResult> {
    const existing = await this.userRepo.findByEmail(data.email);
    if (existing) {
      throw new ConflictException('Email already registered');
    }

    const passwordHash = await this.passwordService.hash(data.password);
    const user = await this.userRepo.create({
      email: data.email,
      passwordHash,
      firstName: data.firstName,
      lastName: data.lastName,
      role: RoleEnum.ADVISOR,
    });

    const tokens = await this.generateTokens(user.id, user.email, user.role);

    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName,
      },
      tokens,
    };
  }

  async refreshToken(token: string): Promise<TokenPair> {
    const stored = await this.refreshTokenRepo.findByToken(token);
    if (!stored || stored.isRevoked || stored.expiresAt < new Date()) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    await this.refreshTokenRepo.revoke(stored.id);

    const user = await this.userRepo.findById(stored.userId);
    if (!user || !user.isActive) {
      throw new UnauthorizedException('User not found or inactive');
    }

    return this.generateTokens(user.id, user.email, user.role);
  }

  async logout(userId: string, sessionToken: string): Promise<void> {
    const session = await this.sessionRepo.findByToken(sessionToken);
    if (session) {
      await this.sessionRepo.revoke(session.id);
    }
    await this.refreshTokenRepo.revokeAllByUserId(userId);
  }

  async validateUser(userId: string): Promise<{ id: string; email: string; role: string } | null> {
    const user = await this.userRepo.findById(userId);
    if (!user || !user.isActive) return null;
    return { id: user.id, email: user.email, role: user.role };
  }

  private async generateTokens(userId: string, email: string, role: string): Promise<TokenPair> {
    const payload = { sub: userId, email, role };

    const accessToken = this.jwtService.sign(payload, {
      expiresIn: process.env.JWT_ACCESS_EXPIRY || '15m',
      secret: process.env.JWT_ACCESS_SECRET,
    });

    const refreshTokenValue = crypto.randomUUID();
    await this.refreshTokenRepo.create({
      userId,
      token: refreshTokenValue,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    return { accessToken, refreshToken: refreshTokenValue };
  }
}
