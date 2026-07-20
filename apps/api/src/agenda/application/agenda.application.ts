import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { ICalendarRepository, CALENDAR_REPOSITORY } from '../domain/calendar.repository';
import { IReminderRepository, REMINDER_REPOSITORY } from '../domain/reminder.repository';

@Injectable()
export class AgendaApplicationService {
  constructor(
    @Inject(CALENDAR_REPOSITORY) private readonly calendarRepo: ICalendarRepository,
    @Inject(REMINDER_REPOSITORY) private readonly reminderRepo: IReminderRepository,
  ) {}

  async createEvent(data: {
    ownerId: string; title: string; description?: string; eventType?: string;
    startDate: Date; endDate?: Date; isAllDay?: boolean;
    opportunityId?: string; color?: string;
  }) {
    return this.calendarRepo.create(data);
  }

  async updateEvent(id: string, data: {
    title?: string; description?: string; eventType?: string;
    startDate?: Date; endDate?: Date; isAllDay?: boolean; color?: string;
  }) {
    const event = await this.calendarRepo.findById(id);
    if (!event) throw new NotFoundException('Event not found');
    return this.calendarRepo.update(id, data);
  }

  async deleteEvent(id: string) {
    const event = await this.calendarRepo.findById(id);
    if (!event) throw new NotFoundException('Event not found');
    await this.calendarRepo.softDelete(id);
  }

  async getEvents(ownerId: string, startDate: string, endDate: string) {
    return this.calendarRepo.findByOwnerId(ownerId, {
      startDate: new Date(startDate),
      endDate: new Date(endDate),
    });
  }

  async createReminder(data: {
    ownerId: string; title: string; description?: string;
    remindAt: Date; opportunityId?: string; calendarEventId?: string;
  }) {
    return this.reminderRepo.create(data);
  }

  async getReminders(ownerId: string) {
    return this.reminderRepo.findByOwnerId(ownerId);
  }

  async deleteReminder(id: string) {
    const reminder = await this.reminderRepo.findById(id);
    if (!reminder) throw new NotFoundException('Reminder not found');
    await this.reminderRepo.delete(id);
  }
}
