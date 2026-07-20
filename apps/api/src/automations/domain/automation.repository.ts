import { AutomationRule, AutomationLog } from '@prisma/client';

export interface IAutomationRuleRepository {
  findById(id: string): Promise<AutomationRule | null>;
  findMany(isActiveOnly?: boolean): Promise<AutomationRule[]>;
  findByTrigger(trigger: string): Promise<AutomationRule[]>;
  create(data: { name: string; trigger: string; config: Record<string, unknown> }): Promise<AutomationRule>;
  update(id: string, data: { name?: string; config?: Record<string, unknown>; isActive?: boolean }): Promise<AutomationRule>;
  delete(id: string): Promise<void>;
}

export interface IAutomationLogRepository {
  log(data: { ruleId: string; trigger: string; action: string; entityId?: string; result?: string; metadata?: Record<string, unknown> }): Promise<AutomationLog>;
  findMany(params: { ruleId?: string; page?: number; limit?: number }): Promise<{ data: AutomationLog[]; total: number }>;
}

export const AUTOMATION_RULE_REPOSITORY = 'AUTOMATION_RULE_REPOSITORY';
export const AUTOMATION_LOG_REPOSITORY = 'AUTOMATION_LOG_REPOSITORY';
