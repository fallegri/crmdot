import { Injectable } from '@nestjs/common';
import { CalendarEvent } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { ICalendarRepository } from '../domain/calendar.repository';

@Injectable()
export class PrismaCalendarRepository implements ICalendarRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<CalendarEvent | null> {
    return this.prisma.calendarEvent.findUnique({ where: { id } });
  }

  async findByOwnerId(ownerId: string, params: { startDate: Date; endDate: Date }): Promise<CalendarEvent[]> {
    return this.prisma.calendarEvent.findMany({
      where: {
        ownerId,
        isActive: true,
        startDate: { gte: params.startDate },
        endDate: { lte: params.endDate },
      },
      orderBy: { startDate: 'asc' },
    });
  }

  async create(data: {
    ownerId: string; title: string; description?: string; eventType?: string;
    startDate: Date; endDate?: Date; isAllDay?: boolean;
    opportunityId?: string; color?: string;
  }): Promise<CalendarEvent> {
    return this.prisma.calendarEvent.create({ data: { ...data, eventType: data.eventType || 'OTHER' } });
  }

  async update(id: string, data: Partial<CalendarEvent>): Promise<CalendarEvent> {
    return this.prisma.calendarEvent.update({ where: { id }, data });
  }

  async softDelete(id: string): Promise<void> {
    await this.prisma.calendarEvent.update({ where: { id }, data: { isActive: false } });
  }
}
