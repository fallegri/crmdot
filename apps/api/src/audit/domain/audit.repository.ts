import { AuditLog } from '@prisma/client';

export interface IAuditLogRepository {
  create(data: {
    actorId?: string;
    action: string;
    entity: string;
    entityId?: string;
    diff?: Record<string, unknown>;
    metadata?: Record<string, unknown>;
    ipAddress?: string;
  }): Promise<AuditLog>;
  findById(id: string): Promise<AuditLog | null>;
  findMany(params: {
    actorId?: string;
    entity?: string;
    entityId?: string;
    action?: string;
    page?: number;
    limit?: number;
  }): Promise<{ data: AuditLog[]; total: number }>;
}

export const AUDIT_LOG_REPOSITORY = 'AUDIT_LOG_REPOSITORY';
