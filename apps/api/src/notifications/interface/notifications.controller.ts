import {
  Controller, Get, Patch, Param, Query, UseGuards, Req,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { NotificationsApplicationService } from '../application/notifications.application';
import { JwtAuthGuard } from '../../identity/interface/guards/jwt-auth.guard';
import { Request } from 'express';

@ApiTags('Notifications')
@Controller('notifications')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class NotificationsController {
  constructor(private readonly notifications: NotificationsApplicationService) {}

  @Get()
  @ApiOperation({ summary: 'List my notifications' })
  @ApiQuery({ name: 'unreadOnly', required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async list(
    @Req() req: Request,
    @Query('unreadOnly') unreadOnly?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    const userId = (req as any).user?.sub;
    return this.notifications.listForUser(userId, unreadOnly === 'true', page, limit);
  }

  @Patch(':id/read')
  @ApiOperation({ summary: 'Mark notification as read' })
  async markRead(@Param('id') id: string, @Req() req: Request) {
    const userId = (req as any).user?.sub;
    return this.notifications.markAsRead(id, userId);
  }

  @Patch('read-all')
  @ApiOperation({ summary: 'Mark all as read' })
  async markAllRead(@Req() req: Request) {
    const userId = (req as any).user?.sub;
    await this.notifications.markAllAsRead(userId);
    return { ok: true };
  }
}
