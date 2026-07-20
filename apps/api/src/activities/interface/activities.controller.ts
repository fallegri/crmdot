import {
  Controller, Get, Post, Body, Param, Query, UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ActivitiesApplicationService } from '../application/activities.application';
import { JwtAuthGuard } from '../../identity/interface/guards/jwt-auth.guard';
import { RequirePermission } from '../../identity/interface/decorators/require-permission.decorator';
import { PermissionsGuard } from '../../identity/interface/guards/permissions.guard';
import { CurrentUser } from '../../identity/interface/decorators/current-user.decorator';
import { AddActivityDto } from './dto/activity.dto';

@ApiTags('Activities')
@Controller('opportunities/:opportunityId/activities')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@ApiBearerAuth()
export class ActivitiesController {
  constructor(private readonly activities: ActivitiesApplicationService) {}

  @Post()
  @RequirePermission('activities', 'create')
  @ApiOperation({ summary: 'Add activity to opportunity timeline (append-only)' })
  addActivity(
    @Param('opportunityId') opportunityId: string,
    @Body() dto: AddActivityDto,
    @CurrentUser() user: any,
  ) {
    return this.activities.addActivity({
      opportunityId,
      type: dto.type,
      description: dto.description,
      note: dto.note,
      actorId: user?.id,
    });
  }

  @Get()
  @RequirePermission('activities', 'read')
  @ApiOperation({ summary: 'Get opportunity activity timeline' })
  getActivities(
    @Param('opportunityId') opportunityId: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.activities.getActivities(opportunityId, { page, limit });
  }
}
