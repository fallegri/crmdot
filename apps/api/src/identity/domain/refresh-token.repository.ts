import { RefreshToken } from '@prisma/client';

export interface IRefreshTokenRepository {
  create(data: {
    userId: string;
    token: string;
    expiresAt: Date;
  }): Promise<RefreshToken>;
  findByToken(token: string): Promise<RefreshToken | null>;
  revoke(id: string): Promise<void>;
  revokeAllByUserId(userId: string): Promise<void>;
  cleanupExpired(): Promise<void>;
}

export const REFRESH_TOKEN_REPOSITORY = 'REFRESH_TOKEN_REPOSITORY';
