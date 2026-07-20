export interface IPasswordService {
  hash(password: string): Promise<string>;
  compare(password: string, hash: string): Promise<boolean>;
  generateResetToken(): string;
  validateResetToken(token: string): boolean;
}

export const PASSWORD_SERVICE = 'PASSWORD_SERVICE';
