import { Injectable } from '@nestjs/common';
import { AutomationRule, AutomationLog, Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { IAutomationRuleRepository, IAutomationLogRepository } from '../domain/automation.repository';

@Injectable()
export class PrismaAutomationRuleRepository implements IAutomationRuleRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<AutomationRule | null> {
    return this.prisma.automationRule.findUnique({ where: { id } });
  }

  async findMany(isActiveOnly?: boolean): Promise<AutomationRule[]> {
    const where: any = {};
    if (isActiveOnly) where.isActive = true;
    return this.prisma.automationRule.findMany({ where, orderBy: { createdAt: 'desc' } });
  }

  async findByTrigger(trigger: string): Promise<AutomationRule[]> {
    return this.prisma.automationRule.findMany({ where: { trigger, isActive: true } });
  }

  async create(data: { name: string; trigger: string; config: Record<string, unknown> }): Promise<AutomationRule> {
    return this.prisma.automationRule.create({ data: { ...data, config: data.config as Prisma.InputJsonValue } });
  }

  async update(id: string, data: { name?: string; config?: Record<string, unknown>; isActive?: boolean }): Promise<AutomationRule> {
    return this.prisma.automationRule.update({ where: { id }, data: data as any });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.automationRule.delete({ where: { id } });
  }
}

@Injectable()
export class PrismaAutomationLogRepository implements IAutomationLogRepository {
  constructor(private readonly prisma: PrismaService) {}

  async log(data: { ruleId: string; trigger: string; action: string; entityId?: string; result?: string; metadata?: Record<string, unknown> }): Promise<AutomationLog> {
    return this.prisma.automationLog.create({
      data: {
        ruleId: data.ruleId,
        trigger: data.trigger,
        action: data.action,
        entityId: data.entityId,
        result: data.result,
        metadata: (data.metadata || undefined) as Prisma.InputJsonValue | undefined,
      },
    });
  }

  async findMany(params: { ruleId?: string; page?: number; limit?: number }): Promise<{ data: AutomationLog[]; total: number }> {
    const page = params.page || 1;
    const limit = params.limit || 50;
    const skip = (page - 1) * limit;
    const where: any = {};
    if (params.ruleId) where.ruleId = params.ruleId;

    const [data, total] = await Promise.all([
      this.prisma.automationLog.findMany({ where, skip, take: limit, orderBy: { createdAt: 'desc' } }),
      this.prisma.automationLog.count({ where }),
    ]);
    return { data, total };
  }
}
