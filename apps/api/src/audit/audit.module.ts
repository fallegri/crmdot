import { Global, Module } from '@nestjs/common';
import { AuditApplicationService } from './application/audit.application';
import { PrismaAuditLogRepository } from './infrastructure/prisma-audit.repository';
import { AUDIT_LOG_REPOSITORY } from './domain/audit.repository';
import { AuditController } from './interface/audit.controller';

@Global()
@Module({
  controllers: [AuditController],
  providers: [
    AuditApplicationService,
    {
      provide: AUDIT_LOG_REPOSITORY,
      useClass: PrismaAuditLogRepository,
    },
  ],
  exports: [AUDIT_LOG_REPOSITORY, AuditApplicationService],
})
export class AuditModule {}
