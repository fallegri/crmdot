import { Injectable, Inject, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { IAutomationRuleRepository, AUTOMATION_RULE_REPOSITORY } from '../domain/automation.repository';
import { PrismaService } from '../../prisma/prisma.service';
import { IActivityRepository, ACTIVITY_REPOSITORY } from '../../activities/domain/activity.repository';
import { IReminderRepository, REMINDER_REPOSITORY } from '../../agenda/domain/reminder.repository';

@Injectable()
export class AutomationEngine {
  private readonly logger = new Logger(AutomationEngine.name);

  constructor(
    @Inject(AUTOMATION_RULE_REPOSITORY)
    private readonly ruleRepo: IAutomationRuleRepository,
    private readonly prisma: PrismaService,
    @Inject(ACTIVITY_REPOSITORY)
    private readonly activityRepo: IActivityRepository,
    @Inject(REMINDER_REPOSITORY)
    private readonly reminderRepo: IReminderRepository,
  ) {}

  @Cron(CronExpression.EVERY_30_MINUTES)
  async tick() {
    this.logger.log('Automation engine tick starting');
    const rules = await this.ruleRepo.findMany(true);
    for (const rule of rules) {
      try {
        await this.evaluateRule(rule);
      } catch (err) {
        this.logger.error(`Rule ${rule.id} (${rule.name}) failed: ${err}`);
      }
    }
    this.logger.log('Automation engine tick complete');
  }

  private async evaluateRule(rule: { id: string; name: string; trigger: string; config: any }) {
    switch (rule.trigger) {
      case 'FOLLOW_UP':
        await this.processFollowUpRules(rule);
        break;
      case 'INACTIVITY':
        await this.processInactivityRules(rule);
        break;
      case 'AUTO_TASK':
        await this.processAutoTaskRules(rule);
        break;
      default:
        this.logger.warn(`Unknown trigger: ${rule.trigger}`);
    }
  }

  private async processFollowUpRules(rule: { id: string; config: any }) {
    const stageId = rule.config.stageId;
    const maxDays = rule.config.maxDays || 3;

    const opportunities = await this.prisma.opportunity.findMany({
      where: {
        pipelineStageId: stageId,
        isEnrolled: false,
        updatedAt: { lte: new Date(Date.now() - maxDays * 24 * 60 * 60 * 1000) },
      },
      take: 50,
    });

    for (const opp of opportunities) {
      await this.activityRepo.create({
        opportunityId: opp.id,
        type: 'SYSTEM',
        description: `Follow-up reminder: opportunity in stage for over ${maxDays} days`,
        metadata: { ruleId: rule.id },
      });
    }
  }

  private async processInactivityRules(rule: { id: string; config: any }) {
    const maxInactiveDays = rule.config.maxInactiveDays || 7;

    const opportunities = await this.prisma.opportunity.findMany({
      where: {
        isEnrolled: false,
        updatedAt: { lte: new Date(Date.now() - maxInactiveDays * 24 * 60 * 60 * 1000) },
      },
      include: { owner: true },
      take: 50,
    });

    for (const opp of opportunities) {
      await this.activityRepo.create({
        opportunityId: opp.id,
        type: 'SYSTEM',
        description: `Inactivity alert: no activity for ${maxInactiveDays} days`,
        metadata: { ruleId: rule.id },
      });

      if (opp.ownerId && rule.config.createReminder) {
        await this.reminderRepo.create({
          ownerId: opp.ownerId,
          title: `Inactive opportunity follow-up`,
          description: `Opportunity has been inactive for ${maxInactiveDays} days`,
          remindAt: new Date(Date.now() + 1 * 60 * 60 * 1000),
          opportunityId: opp.id,
        });
      }
    }
  }

  private async processAutoTaskRules(rule: { id: string; config: any }) {
    const fromStage = rule.config.fromStage;
    const toStage = rule.config.toStage;
    const taskDescription = rule.config.taskDescription || 'Follow up required';

    const transitions = await this.prisma.stageTransition.findMany({
      where: {
        fromStageId: fromStage,
        toStageId: toStage,
        createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      },
      include: { opportunity: true },
      take: 50,
    });

    for (const transition of transitions) {
      await this.activityRepo.create({
        opportunityId: transition.opportunityId,
        type: 'SYSTEM',
        description: taskDescription,
        metadata: { ruleId: rule.id, transitionId: transition.id },
      });
    }
  }
}
