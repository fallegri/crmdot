import {
  Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { CatalogApplicationService } from '../application/catalog.application';
import { JwtAuthGuard } from '../../identity/interface/guards/jwt-auth.guard';
import { RequirePermission } from '../../identity/interface/decorators/require-permission.decorator';
import { PermissionsGuard } from '../../identity/interface/guards/permissions.guard';
import {
  CreateFacultyDto, UpdateFacultyDto,
  CreateProgramDto, UpdateProgramDto,
  CreateCohortDto, UpdateCohortDto,
} from './dto/catalog.dto';

@ApiTags('Catalog')
@Controller('catalog')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@ApiBearerAuth()
export class CatalogController {
  constructor(private readonly catalog: CatalogApplicationService) {}

  @Post('faculties')
  @RequirePermission('catalog', 'create')
  @ApiOperation({ summary: 'Create a faculty' })
  createFaculty(@Body() dto: CreateFacultyDto) {
    return this.catalog.createFaculty(dto);
  }

  @Get('faculties')
  @RequirePermission('catalog', 'read')
  @ApiOperation({ summary: 'List faculties' })
  getFaculties(
    @Query('search') search?: string,
    @Query('isActive') isActive?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.catalog.getFaculties({
      search,
      isActive: isActive !== undefined ? isActive === 'true' : undefined,
      page, limit,
    });
  }

  @Get('faculties/:id')
  @RequirePermission('catalog', 'read')
  @ApiOperation({ summary: 'Get faculty by id' })
  getFaculty(@Param('id') id: string) {
    return this.catalog.getFaculty(id);
  }

  @Patch('faculties/:id')
  @RequirePermission('catalog', 'update')
  @ApiOperation({ summary: 'Update faculty' })
  updateFaculty(@Param('id') id: string, @Body() dto: UpdateFacultyDto) {
    return this.catalog.updateFaculty(id, dto);
  }

  @Post('programs')
  @RequirePermission('catalog', 'create')
  @ApiOperation({ summary: 'Create a program' })
  createProgram(@Body() dto: CreateProgramDto) {
    return this.catalog.createProgram(dto);
  }

  @Get('programs')
  @RequirePermission('catalog', 'read')
  @ApiOperation({ summary: 'List programs' })
  getPrograms(
    @Query('facultyId') facultyId?: string,
    @Query('modality') modality?: string,
    @Query('search') search?: string,
    @Query('isActive') isActive?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.catalog.getPrograms({
      facultyId, modality, search,
      isActive: isActive !== undefined ? isActive === 'true' : undefined,
      page, limit,
    });
  }

  @Get('programs/:id')
  @RequirePermission('catalog', 'read')
  @ApiOperation({ summary: 'Get program by id' })
  getProgram(@Param('id') id: string) {
    return this.catalog.getProgram(id);
  }

  @Patch('programs/:id')
  @RequirePermission('catalog', 'update')
  @ApiOperation({ summary: 'Update program' })
  updateProgram(@Param('id') id: string, @Body() dto: UpdateProgramDto) {
    return this.catalog.updateProgram(id, dto);
  }

  @Post('cohorts')
  @RequirePermission('catalog', 'create')
  @ApiOperation({ summary: 'Create a cohort/convocatoria' })
  createCohort(@Body() dto: CreateCohortDto) {
    return this.catalog.createCohort({
      ...dto,
      startDate: dto.startDate ? new Date(dto.startDate) : undefined,
      endDate: dto.endDate ? new Date(dto.endDate) : undefined,
      enrollmentEnd: dto.enrollmentEnd ? new Date(dto.enrollmentEnd) : undefined,
    });
  }

  @Get('cohorts')
  @RequirePermission('catalog', 'read')
  @ApiOperation({ summary: 'List cohorts' })
  getCohorts(
    @Query('programId') programId?: string,
    @Query('isActive') isActive?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.catalog.getCohorts({
      programId,
      isActive: isActive !== undefined ? isActive === 'true' : undefined,
      page, limit,
    });
  }

  @Get('cohorts/:id')
  @RequirePermission('catalog', 'read')
  @ApiOperation({ summary: 'Get cohort by id' })
  getCohort(@Param('id') id: string) {
    return this.catalog.getCohort(id);
  }

  @Patch('cohorts/:id')
  @RequirePermission('catalog', 'update')
  @ApiOperation({ summary: 'Update cohort' })
  updateCohort(@Param('id') id: string, @Body() dto: UpdateCohortDto) {
    return this.catalog.updateCohort(id, {
      ...dto,
      startDate: dto.startDate ? new Date(dto.startDate) : undefined,
      endDate: dto.endDate ? new Date(dto.endDate) : undefined,
      enrollmentEnd: dto.enrollmentEnd ? new Date(dto.enrollmentEnd) : undefined,
    });
  }
}
