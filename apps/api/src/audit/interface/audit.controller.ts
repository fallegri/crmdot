import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AuditApplicationService } from '../application/audit.application';
import { JwtAuthGuard } from '../../identity/interface/guards/jwt-auth.guard';
import { RequirePermission } from '../../identity/interface/decorators/require-permission.decorator';
import { PermissionsGuard } from '../../identity/interface/guards/permissions.guard';

@ApiTags('Audit')
@Controller('audit')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@ApiBearerAuth()
export class AuditController {
  constructor(private readonly auditService: AuditApplicationService) {}

  @Get('logs')
  @RequirePermission('audit', 'read')
  @ApiOperation({ summary: 'Get audit logs' })
  async getLogs(
    @Query('actorId') actorId?: string,
    @Query('entity') entity?: string,
    @Query('entityId') entityId?: string,
    @Query('action') action?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.auditService.findMany({ actorId, entity, entityId, action, page, limit });
  }
}
