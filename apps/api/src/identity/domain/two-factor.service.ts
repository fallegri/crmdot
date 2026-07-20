export interface ITwoFactorService {
  generateSecret(): { secret: string; otpauthUrl: string };
  verify(token: string, secret: string): boolean;
  enable(userId: string, secret: string): Promise<void>;
  disable(userId: string): Promise<void>;
}

export const TWO_FACTOR_SERVICE = 'TWO_FACTOR_SERVICE';
