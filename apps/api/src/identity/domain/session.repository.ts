import { Session } from '@prisma/client';

export interface ISessionRepository {
  create(data: {
    userId: string;
    token: string;
    ipAddress?: string;
    userAgent?: string;
    expiresAt: Date;
  }): Promise<Session>;
  findByToken(token: string): Promise<Session | null>;
  findActiveByUserId(userId: string): Promise<Session[]>;
  revoke(id: string): Promise<void>;
  revokeAllByUserId(userId: string): Promise<void>;
  cleanupExpired(): Promise<void>;
}

export const SESSION_REPOSITORY = 'SESSION_REPOSITORY';
