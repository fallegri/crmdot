import { Injectable } from '@nestjs/common';
import * as bcryptjs from 'bcryptjs';
import * as crypto from 'crypto';
import { IPasswordService } from '../domain/password.service';

@Injectable()
export class BcryptPasswordService implements IPasswordService {
  private readonly saltRounds = 10;

  async hash(password: string): Promise<string> {
    return bcryptjs.hash(password, this.saltRounds);
  }

  async compare(password: string, hash: string): Promise<boolean> {
    return bcryptjs.compare(password, hash);
  }

  generateResetToken(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  validateResetToken(token: string): boolean {
    return token.length === 64 && /^[a-f0-9]+$/.test(token);
  }
}
