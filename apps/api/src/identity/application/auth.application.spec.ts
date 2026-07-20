import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { AuthApplicationService } from './auth.application';

describe('AuthApplicationService', () => {
  let service: AuthApplicationService;
  let userRepo: any;
  let sessionRepo: any;
  let refreshTokenRepo: any;
  let passwordService: any;
  let jwtService: any;

  beforeEach(async () => {
    userRepo = {
      findByEmail: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
    };
    sessionRepo = {
      create: jest.fn(),
      findByToken: jest.fn(),
      revoke: jest.fn(),
    };
    refreshTokenRepo = {
      create: jest.fn(),
      findByToken: jest.fn(),
      revoke: jest.fn(),
      revokeAllByUserId: jest.fn(),
    };
    passwordService = {
      hash: jest.fn(),
      compare: jest.fn(),
    };
    jwtService = {
      sign: jest.fn().mockReturnValue('mock-access-token'),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthApplicationService,
        { provide: 'USER_REPOSITORY', useValue: userRepo },
        { provide: 'SESSION_REPOSITORY', useValue: sessionRepo },
        { provide: 'REFRESH_TOKEN_REPOSITORY', useValue: refreshTokenRepo },
        { provide: 'PASSWORD_SERVICE', useValue: passwordService },
        { provide: JwtService, useValue: jwtService },
      ],
    }).compile();

    service = module.get<AuthApplicationService>(AuthApplicationService);
  });

  describe('register', () => {
    it('should create a new user and return tokens', async () => {
      userRepo.findByEmail.mockResolvedValue(null);
      passwordService.hash.mockResolvedValue('hashed-password');
      userRepo.create.mockResolvedValue({
        id: 'user-1',
        email: 'test@test.com',
        role: 'ADVISOR',
        firstName: 'Test',
        lastName: 'User',
      });
      refreshTokenRepo.create.mockResolvedValue({});

      const result = await service.register({
        email: 'test@test.com',
        password: 'password123',
        firstName: 'Test',
        lastName: 'User',
      });

      expect(result.user.email).toBe('test@test.com');
      expect(result.tokens.accessToken).toBeDefined();
      expect(result.tokens.refreshToken).toBeDefined();
    });

    it('should throw ConflictException if email exists', async () => {
      userRepo.findByEmail.mockResolvedValue({ id: 'existing' });

      await expect(
        service.register({
          email: 'existing@test.com',
          password: 'password123',
          firstName: 'Test',
          lastName: 'User',
        }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('login', () => {
    it('should authenticate and return tokens', async () => {
      userRepo.findByEmail.mockResolvedValue({
        id: 'user-1',
        email: 'test@test.com',
        role: 'ADVISOR',
        firstName: 'Test',
        lastName: 'User',
        passwordHash: 'hashed',
        isActive: true,
      });
      passwordService.compare.mockResolvedValue(true);
      refreshTokenRepo.create.mockResolvedValue({});
      sessionRepo.create.mockResolvedValue({});

      const result = await service.login('test@test.com', 'password123');

      expect(result.tokens.accessToken).toBe('mock-access-token');
    });

    it('should throw UnauthorizedException for invalid credentials', async () => {
      userRepo.findByEmail.mockResolvedValue(null);

      await expect(service.login('wrong@test.com', 'password')).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });
});
