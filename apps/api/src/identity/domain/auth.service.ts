export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResult {
  user: {
    id: string;
    email: string;
    role: string;
    firstName: string;
    lastName: string;
  };
  tokens: TokenPair;
}

export interface IAuthService {
  login(email: string, password: string, ipAddress?: string, userAgent?: string): Promise<AuthResult>;
  register(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
  }): Promise<AuthResult>;
  refreshToken(token: string): Promise<TokenPair>;
  logout(userId: string, sessionToken: string): Promise<void>;
  validateUser(userId: string): Promise<{ id: string; email: string; role: string } | null>;
}

export const AUTH_SERVICE = 'AUTH_SERVICE';
