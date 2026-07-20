export const DATABASE_URL = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/udicrm';

export const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

export const JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || '';
export const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || '';
export const JWT_ACCESS_EXPIRY = process.env.JWT_ACCESS_EXPIRY || '15m';
export const JWT_REFRESH_EXPIRY = process.env.JWT_REFRESH_EXPIRY || '7d';

export const API_PORT = parseInt(process.env.API_PORT || '3001', 10);
export const WEB_PORT = parseInt(process.env.WEB_PORT || '3000', 10);

export const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:3000';

export const SWAGGER_PATH = process.env.SWAGGER_PATH || 'api/docs';

export const isDev = process.env.NODE_ENV !== 'production';
export const isTest = process.env.NODE_ENV === 'test';
