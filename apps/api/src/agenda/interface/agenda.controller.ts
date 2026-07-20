import {
  Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AgendaApplicationService } from '../application/agenda.application';
import { JwtAuthGuard } from '../../identity/interface/guards/jwt-auth.guard';
import { RequirePermission } from '../../identity/interface/decorators/require-permission.decorator';
import { PermissionsGuard } from '../../identity/interface/guards/permissions.guard';
import { CurrentUser } from '../../identity/interface/decorators/current-user.decorator';
import { CreateEventDto, UpdateEventDto, CreateReminderDto } from './dto/agenda.dto';

@ApiTags('Agenda')
@Controller('agenda')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@ApiBearerAuth()
export class AgendaController {
  constructor(private readonly agenda: AgendaApplicationService) {}

  @Post('events')
  @RequirePermission('agenda', 'create')
  @ApiOperation({ summary: 'Create calendar event' })
  createEvent(@Body() dto: CreateEventDto, @CurrentUser() user: any) {
    return this.agenda.createEvent({
      ...dto,
      ownerId: user.id,
      startDate: new Date(dto.startDate),
      endDate: dto.endDate ? new Date(dto.endDate) : undefined,
    });
  }

  @Get('events')
  @RequirePermission('agenda', 'read')
  @ApiOperation({ summary: 'Get events in date range' })
  getEvents(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @CurrentUser() user: any,
  ) {
    return this.agenda.getEvents(user.id, startDate, endDate);
  }

  @Patch('events/:id')
  @RequirePermission('agenda', 'update')
  @ApiOperation({ summary: 'Update event' })
  updateEvent(@Param('id') id: string, @Body() dto: UpdateEventDto) {
    return this.agenda.updateEvent(id, {
      ...dto,
      startDate: dto.startDate ? new Date(dto.startDate) : undefined,
      endDate: dto.endDate ? new Date(dto.endDate) : undefined,
    });
  }

  @Delete('events/:id')
  @RequirePermission('agenda', 'delete')
  @ApiOperation({ summary: 'Delete event' })
  deleteEvent(@Param('id') id: string) {
    return this.agenda.deleteEvent(id);
  }

  @Post('reminders')
  @RequirePermission('agenda', 'create')
  @ApiOperation({ summary: 'Create reminder' })
  createReminder(@Body() dto: CreateReminderDto, @CurrentUser() user: any) {
    return this.agenda.createReminder({
      ...dto,
      ownerId: user.id,
      remindAt: new Date(dto.remindAt),
    });
  }

  @Get('reminders')
  @RequirePermission('agenda', 'read')
  @ApiOperation({ summary: 'Get my reminders' })
  getReminders(@CurrentUser() user: any) {
    return this.agenda.getReminders(user.id);
  }

  @Delete('reminders/:id')
  @RequirePermission('agenda', 'delete')
  @ApiOperation({ summary: 'Delete reminder' })
  deleteReminder(@Param('id') id: string) {
    return this.agenda.deleteReminder(id);
  }
}
