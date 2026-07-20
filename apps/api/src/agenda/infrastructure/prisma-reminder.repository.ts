import { Injectable } from '@nestjs/common';
import { Reminder } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { IReminderRepository } from '../domain/reminder.repository';

@Injectable()
export class PrismaReminderRepository implements IReminderRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<Reminder | null> {
    return this.prisma.reminder.findUnique({ where: { id } });
  }

  async findByOwnerId(ownerId: string, params?: { isSent?: boolean }): Promise<Reminder[]> {
    const where: any = { ownerId };
    if (params?.isSent !== undefined) where.isSent = params.isSent;
    return this.prisma.reminder.findMany({ where, orderBy: { remindAt: 'asc' } });
  }

  async findPending(upTo: Date): Promise<Reminder[]> {
    return this.prisma.reminder.findMany({
      where: { isSent: false, remindAt: { lte: upTo } },
      orderBy: { remindAt: 'asc' },
    });
  }

  async create(data: {
    ownerId: string; title: string; description?: string;
    remindAt: Date; opportunityId?: string; calendarEventId?: string;
  }): Promise<Reminder> {
    return this.prisma.reminder.create({ data });
  }

  async update(id: string, data: Partial<Reminder>): Promise<Reminder> {
    return this.prisma.reminder.update({ where: { id }, data });
  }

  async markAsSent(id: string): Promise<void> {
    await this.prisma.reminder.update({ where: { id }, data: { isSent: true } });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.reminder.delete({ where: { id } });
  }
}
