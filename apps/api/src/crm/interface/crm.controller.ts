import {
  Controller, Get, Post, Patch, Body, Param, Query, UseGuards, Req,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { CrmApplicationService } from '../application/crm.application';
import { JwtAuthGuard } from '../../identity/interface/guards/jwt-auth.guard';
import { RequirePermission } from '../../identity/interface/decorators/require-permission.decorator';
import { PermissionsGuard } from '../../identity/interface/guards/permissions.guard';
import { CurrentUser } from '../../identity/interface/decorators/current-user.decorator';
import {
  CreateContactDto, UpdateContactDto,
  CreateOpportunityDto, TransitionStageDto,
  EnrollOpportunityDto, ReassignOpportunityDto,
  UpdatePipelineStageDto, AssignAdvisorDto,
} from './dto/crm.dto';

@ApiTags('CRM')
@Controller('crm')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@ApiBearerAuth()
export class CrmController {
  constructor(private readonly crm: CrmApplicationService) {}

  @Post('contacts')
  @RequirePermission('contacts', 'create')
  @ApiOperation({ summary: 'Create or find contact (with dedup)' })
  createContact(@Body() dto: CreateContactDto) {
    return this.crm.findOrCreateContact({
      ...dto,
      birthDate: dto.birthDate ? new Date(dto.birthDate) : undefined,
    });
  }

  @Get('contacts')
  @RequirePermission('contacts', 'read')
  @ApiOperation({ summary: 'List contacts' })
  getContacts(
    @Query('search') search?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.crm['contactRepo'].findMany({ search, page, limit });
  }

  @Get('contacts/:id')
  @RequirePermission('contacts', 'read')
  @ApiOperation({ summary: 'Get contact by id' })
  async getContact(@Param('id') id: string) {
    return this.crm['contactRepo'].findById(id);
  }

  @Patch('contacts/:id')
  @RequirePermission('contacts', 'update')
  @ApiOperation({ summary: 'Update contact' })
  async updateContact(@Param('id') id: string, @Body() dto: UpdateContactDto) {
    const contact = await this.crm['contactRepo'].findById(id);
    if (!contact) return { error: 'Contact not found' };
    return this.crm['contactRepo'].update(id, dto);
  }

  @Post('opportunities')
  @RequirePermission('opportunities', 'create')
  @ApiOperation({ summary: 'Create opportunity (with auto-assignment)' })
  createOpportunity(@Body() dto: CreateOpportunityDto, @CurrentUser() user: any) {
    return this.crm.createOpportunity(dto, user?.id);
  }

  @Get('opportunities')
  @RequirePermission('opportunities', 'read')
  @ApiOperation({ summary: 'List opportunities' })
  getOpportunities(
    @Query('contactId') contactId?: string,
    @Query('programId') programId?: string,
    @Query('ownerId') ownerId?: string,
    @Query('pipelineStageId') pipelineStageId?: string,
    @Query('source') source?: string,
    @Query('search') search?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.crm.getOpportunities({ contactId, programId, ownerId, pipelineStageId, source, search, page, limit });
  }

  @Get('opportunities/:id')
  @RequirePermission('opportunities', 'read')
  @ApiOperation({ summary: 'Get opportunity by id' })
  getOpportunity(@Param('id') id: string) {
    return this.crm.getOpportunity(id);
  }

  @Post('opportunities/:id/transition')
  @RequirePermission('opportunities', 'update')
  @ApiOperation({ summary: 'Transition opportunity stage' })
  transitionStage(@Param('id') id: string, @Body() dto: TransitionStageDto, @CurrentUser() user: any) {
    return this.crm.transitionStage(id, dto.toStageId, user?.id, dto.note);
  }

  @Post('opportunities/:id/enroll')
  @RequirePermission('opportunities', 'update')
  @ApiOperation({ summary: 'Enroll opportunity (manual)' })
  enroll(@Param('id') id: string, @Body() dto: EnrollOpportunityDto, @CurrentUser() user: any) {
    return this.crm.enrollOpportunity(id, user?.id, dto.note);
  }

  @Post('opportunities/:id/reassign')
  @RequirePermission('opportunities', 'update')
  @ApiOperation({ summary: 'Reassign opportunity owner' })
  reassign(@Param('id') id: string, @Body() dto: ReassignOpportunityDto) {
    return this.crm.reassignOpportunity(id, dto.ownerId);
  }

  @Get('pipeline')
  @RequirePermission('opportunities', 'read')
  @ApiOperation({ summary: 'Get pipeline stages' })
  getPipeline() {
    return this.crm.getPipelineStages();
  }

  @Patch('pipeline/:id')
  @RequirePermission('opportunities', 'update')
  @ApiOperation({ summary: 'Update pipeline stage config' })
  updatePipelineStage(@Param('id') id: string, @Body() dto: UpdatePipelineStageDto) {
    return this.crm.updatePipelineStage(id, dto);
  }

  @Post('pipeline/seed')
  @RequirePermission('opportunities', 'manage')
  @ApiOperation({ summary: 'Seed default pipeline stages' })
  seedPipeline() {
    return this.crm.seedDefaultPipelineStages();
  }

  @Post('assignments')
  @RequirePermission('opportunities', 'manage')
  @ApiOperation({ summary: 'Assign advisor to program' })
  assignAdvisor(@Body() dto: AssignAdvisorDto) {
    return this.crm.assignAdvisorToProgram(dto.advisorId, dto.programId);
  }

  @Get('assignments/:programId')
  @RequirePermission('opportunities', 'read')
  @ApiOperation({ summary: 'Get program advisors' })
  getAssignments(@Param('programId') programId: string) {
    return this.crm.getAdvisorPrograms(programId);
  }
}
