import { Reminder } from '@prisma/client';

export interface IReminderRepository {
  findById(id: string): Promise<Reminder | null>;
  findByOwnerId(ownerId: string, params?: { isSent?: boolean }): Promise<Reminder[]>;
  findPending(upTo: Date): Promise<Reminder[]>;
  create(data: {
    ownerId: string; title: string; description?: string;
    remindAt: Date; opportunityId?: string; calendarEventId?: string;
  }): Promise<Reminder>;
  update(id: string, data: Partial<Reminder>): Promise<Reminder>;
  markAsSent(id: string): Promise<void>;
  delete(id: string): Promise<void>;
}

export const REMINDER_REPOSITORY = 'REMINDER_REPOSITORY';
