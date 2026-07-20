import { Injectable, Inject } from '@nestjs/common';
import { IAuditLogRepository, AUDIT_LOG_REPOSITORY } from '../domain/audit.repository';

@Injectable()
export class AuditApplicationService {
  constructor(
    @Inject(AUDIT_LOG_REPOSITORY)
    private readonly auditRepo: IAuditLogRepository,
  ) {}

  async log(data: {
    actorId?: string;
    action: string;
    entity: string;
    entityId?: string;
    diff?: Record<string, unknown>;
    metadata?: Record<string, unknown>;
    ipAddress?: string;
  }) {
    return this.auditRepo.create(data);
  }

  async findMany(params: {
    actorId?: string;
    entity?: string;
    entityId?: string;
    action?: string;
    page?: number;
    limit?: number;
  }) {
    return this.auditRepo.findMany(params);
  }
}
