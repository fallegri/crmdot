import { Module } from '@nestjs/common';
import { AgendaController } from './interface/agenda.controller';
import { AgendaApplicationService } from './application/agenda.application';
import { PrismaCalendarRepository } from './infrastructure/prisma-calendar.repository';
import { PrismaReminderRepository } from './infrastructure/prisma-reminder.repository';
import { CALENDAR_REPOSITORY } from './domain/calendar.repository';
import { REMINDER_REPOSITORY } from './domain/reminder.repository';

@Module({
  controllers: [AgendaController],
  providers: [
    AgendaApplicationService,
    { provide: CALENDAR_REPOSITORY, useClass: PrismaCalendarRepository },
    { provide: REMINDER_REPOSITORY, useClass: PrismaReminderRepository },
  ],
  exports: [AgendaApplicationService],
})
export class AgendaModule {}
