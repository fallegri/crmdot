import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { AutomationsController } from './interface/automations.controller';
import { AutomationsApplicationService } from './application/automations.application';
import { AutomationEngine } from './application/automation.engine';
import { PrismaAutomationRuleRepository, PrismaAutomationLogRepository } from './infrastructure/prisma-automation.repository';
import { AUTOMATION_RULE_REPOSITORY, AUTOMATION_LOG_REPOSITORY } from './domain/automation.repository';
import { ACTIVITY_REPOSITORY } from '../activities/domain/activity.repository';
import { PrismaActivityRepository } from '../activities/infrastructure/prisma-activity.repository';
import { REMINDER_REPOSITORY } from '../agenda/domain/reminder.repository';
import { PrismaReminderRepository } from '../agenda/infrastructure/prisma-reminder.repository';

@Module({
  imports: [ScheduleModule.forRoot()],
  controllers: [AutomationsController],
  providers: [
    AutomationsApplicationService,
    AutomationEngine,
    { provide: AUTOMATION_RULE_REPOSITORY, useClass: PrismaAutomationRuleRepository },
    { provide: AUTOMATION_LOG_REPOSITORY, useClass: PrismaAutomationLogRepository },
    { provide: ACTIVITY_REPOSITORY, useClass: PrismaActivityRepository },
    { provide: REMINDER_REPOSITORY, useClass: PrismaReminderRepository },
  ],
  exports: [AutomationEngine],
})
export class AutomationsModule {}
