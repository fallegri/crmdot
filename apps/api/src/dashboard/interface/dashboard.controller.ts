import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { DashboardApplicationService } from '../application/dashboard.application';
import { JwtAuthGuard } from '../../identity/interface/guards/jwt-auth.guard';
import { RequirePermission } from '../../identity/interface/decorators/require-permission.decorator';
import { PermissionsGuard } from '../../identity/interface/guards/permissions.guard';

@ApiTags('Dashboard')
@Controller('dashboard')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@ApiBearerAuth()
export class DashboardController {
  constructor(private readonly dashboard: DashboardApplicationService) {}

  @Get('pipeline')
  @RequirePermission('dashboard', 'read')
  @ApiOperation({ summary: 'Pipeline summary by stage' })
  getPipeline() {
    return this.dashboard.getPipelineSummary();
  }

  @Get('conversion')
  @RequirePermission('dashboard', 'read')
  @ApiOperation({ summary: 'Stage-to-stage conversion rates' })
  @ApiQuery({ name: 'from', required: false })
  @ApiQuery({ name: 'to', required: false })
  getConversion(@Query('from') from?: string, @Query('to') to?: string) {
    return this.dashboard.getConversionRates(from, to);
  }

  @Get('sources')
  @RequirePermission('dashboard', 'read')
  @ApiOperation({ summary: 'Lead source analytics' })
  getSources() {
    return this.dashboard.getSourceAnalytics();
  }

  @Get('channels')
  @RequirePermission('dashboard', 'read')
  @ApiOperation({ summary: 'Lead channel analytics' })
  getChannels() {
    return this.dashboard.getChannelAnalytics();
  }

  @Get('forecast')
  @RequirePermission('dashboard', 'read')
  @ApiOperation({ summary: 'Weighted revenue forecast' })
  getForecast() {
    return this.dashboard.getForecast();
  }

  @Get('activity-summary')
  @RequirePermission('dashboard', 'read')
  @ApiOperation({ summary: 'Activity summary by type' })
  @ApiQuery({ name: 'startDate', required: false })
  @ApiQuery({ name: 'endDate', required: false })
  getActivitySummary(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.dashboard.getActivitySummary(startDate, endDate);
  }

  @Get('user-performance')
  @RequirePermission('dashboard', 'read')
  @ApiOperation({ summary: 'User performance ranking' })
  getUserPerformance() {
    return this.dashboard.getUserPerformance();
  }
}
