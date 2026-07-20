export type Role = 'ADMIN' | 'DIRECTOR' | 'SUPERVISOR' | 'ADVISOR';

export type Module =
  | 'identity'
  | 'catalog'
  | 'contacts'
  | 'opportunities'
  | 'activities'
  | 'agenda'
  | 'automations'
  | 'campaigns'
  | 'reporting'
  | 'documents'
  | 'notifications'
  | 'audit';

export type Action = 'create' | 'read' | 'update' | 'delete' | 'manage';

export interface Permission {
  module: Module;
  action: Action;
}

export interface UserProfile {
  id: string;
  email: string;
  role: Role;
  firstName: string;
  lastName: string;
  isActive: boolean;
  permissions: Permission[];
}

export interface AuthTokenPayload {
  sub: string;
  email: string;
  role: Role;
  iat?: number;
  exp?: number;
}

export interface PaginatedQuery {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiResponse<T = void> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface AuditEntry {
  id: string;
  actorId: string;
  action: string;
  entity: string;
  entityId?: string;
  diff?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
  timestamp: Date;
}
