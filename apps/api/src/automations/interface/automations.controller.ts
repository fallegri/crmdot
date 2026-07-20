import {
  Controller, Get, Post, Patch, Delete, Body, Param, UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AutomationsApplicationService } from '../application/automations.application';
import { JwtAuthGuard } from '../../identity/interface/guards/jwt-auth.guard';
import { RequirePermission } from '../../identity/interface/decorators/require-permission.decorator';
import { PermissionsGuard } from '../../identity/interface/guards/permissions.guard';
import { CreateRuleDto, UpdateRuleDto } from './dto/automation.dto';

@ApiTags('Automations')
@Controller('automations')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@ApiBearerAuth()
export class AutomationsController {
  constructor(private readonly automations: AutomationsApplicationService) {}

  @Post('rules')
  @RequirePermission('automations', 'create')
  @ApiOperation({ summary: 'Create automation rule' })
  createRule(@Body() dto: CreateRuleDto) {
    return this.automations.createRule(dto);
  }

  @Get('rules')
  @RequirePermission('automations', 'read')
  @ApiOperation({ summary: 'List automation rules' })
  getRules() {
    return this.automations.getRules();
  }

  @Get('rules/:id')
  @RequirePermission('automations', 'read')
  @ApiOperation({ summary: 'Get rule by id' })
  getRule(@Param('id') id: string) {
    return this.automations.getRule(id);
  }

  @Patch('rules/:id')
  @RequirePermission('automations', 'update')
  @ApiOperation({ summary: 'Update rule' })
  updateRule(@Param('id') id: string, @Body() dto: UpdateRuleDto) {
    return this.automations.updateRule(id, dto);
  }

  @Delete('rules/:id')
  @RequirePermission('automations', 'delete')
  @ApiOperation({ summary: 'Delete rule' })
  deleteRule(@Param('id') id: string) {
    return this.automations.deleteRule(id);
  }
}
