import {
  Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { CampaignsApplicationService } from '../application/campaigns.application';
import { JwtAuthGuard } from '../../identity/interface/guards/jwt-auth.guard';
import { RequirePermission } from '../../identity/interface/decorators/require-permission.decorator';
import { PermissionsGuard } from '../../identity/interface/guards/permissions.guard';
import { CreateCampaignDto, UpdateCampaignDto } from './dto/campaign.dto';

@ApiTags('Campaigns')
@Controller('campaigns')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@ApiBearerAuth()
export class CampaignsController {
  constructor(private readonly campaigns: CampaignsApplicationService) {}

  @Post()
  @RequirePermission('campaigns', 'create')
  @ApiOperation({ summary: 'Create campaign' })
  create(@Body() dto: CreateCampaignDto) {
    return this.campaigns.create({
      ...dto,
      startDate: dto.startDate ? new Date(dto.startDate) : undefined,
      endDate: dto.endDate ? new Date(dto.endDate) : undefined,
    });
  }

  @Get()
  @RequirePermission('campaigns', 'read')
  @ApiOperation({ summary: 'List campaigns' })
  list(
    @Query('search') search?: string,
    @Query('isActive') isActive?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.campaigns.list({
      search, page, limit,
      isActive: isActive !== undefined ? isActive === 'true' : undefined,
    });
  }

  @Get(':id')
  @RequirePermission('campaigns', 'read')
  @ApiOperation({ summary: 'Get campaign' })
  get(@Param('id') id: string) {
    return this.campaigns.get(id);
  }

  @Patch(':id')
  @RequirePermission('campaigns', 'update')
  @ApiOperation({ summary: 'Update campaign' })
  update(@Param('id') id: string, @Body() dto: UpdateCampaignDto) {
    return this.campaigns.update(id, {
      ...dto,
      isActive: dto.isActive !== undefined ? dto.isActive === 'true' : undefined,
    });
  }

  @Delete(':id')
  @RequirePermission('campaigns', 'delete')
  @ApiOperation({ summary: 'Delete campaign' })
  delete(@Param('id') id: string) {
    return this.campaigns.delete(id);
  }

  @Get(':id/metrics')
  @RequirePermission('campaigns', 'read')
  @ApiOperation({ summary: 'Get campaign metrics (CPL, CPE)' })
  getMetrics(@Param('id') id: string) {
    return this.campaigns.getMetrics(id);
  }
}
