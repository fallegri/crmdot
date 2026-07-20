import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthController } from './interface/auth.controller';
import { AuthApplicationService } from './application/auth.application';
import { PrismaUserRepository } from './infrastructure/prisma-user.repository';
import { PrismaSessionRepository } from './infrastructure/prisma-session.repository';
import { PrismaRefreshTokenRepository } from './infrastructure/prisma-refresh-token.repository';
import { BcryptPasswordService } from './infrastructure/bcrypt-password.service';
import { TotpTwoFactorService } from './infrastructure/totp-two-factor.service';
import { JwtStrategy } from './infrastructure/jwt.strategy';
import {
  USER_REPOSITORY,
} from './domain/user.repository';
import {
  SESSION_REPOSITORY,
} from './domain/session.repository';
import {
  REFRESH_TOKEN_REPOSITORY,
} from './domain/refresh-token.repository';
import {
  PASSWORD_SERVICE,
} from './domain/password.service';
import {
  TWO_FACTOR_SERVICE,
} from './domain/two-factor.service';
import {
  AUTH_SERVICE,
} from './domain/auth.service';

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.register({
      secret: process.env.JWT_ACCESS_SECRET,
      signOptions: { expiresIn: process.env.JWT_ACCESS_EXPIRY || '15m' },
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthApplicationService,
    JwtStrategy,
    {
      provide: USER_REPOSITORY,
      useClass: PrismaUserRepository,
    },
    {
      provide: SESSION_REPOSITORY,
      useClass: PrismaSessionRepository,
    },
    {
      provide: REFRESH_TOKEN_REPOSITORY,
      useClass: PrismaRefreshTokenRepository,
    },
    {
      provide: PASSWORD_SERVICE,
      useClass: BcryptPasswordService,
    },
    {
      provide: TWO_FACTOR_SERVICE,
      useClass: TotpTwoFactorService,
    },
    {
      provide: AUTH_SERVICE,
      useClass: AuthApplicationService,
    },
  ],
  exports: [
    AUTH_SERVICE,
    JwtModule,
    PassportModule,
    JwtStrategy,
  ],
})
export class IdentityModule {}
