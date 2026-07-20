import { CalendarEvent } from '@prisma/client';

export interface ICalendarRepository {
  findById(id: string): Promise<CalendarEvent | null>;
  findByOwnerId(ownerId: string, params: { startDate: Date; endDate: Date }): Promise<CalendarEvent[]>;
  create(data: {
    ownerId: string; title: string; description?: string; eventType?: string;
    startDate: Date; endDate?: Date; isAllDay?: boolean;
    opportunityId?: string; color?: string;
  }): Promise<CalendarEvent>;
  update(id: string, data: Partial<CalendarEvent>): Promise<CalendarEvent>;
  softDelete(id: string): Promise<void>;
}

export const CALENDAR_REPOSITORY = 'CALENDAR_REPOSITORY';
