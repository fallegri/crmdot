import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { IAutomationRuleRepository, AUTOMATION_RULE_REPOSITORY } from '../domain/automation.repository';

@Injectable()
export class AutomationsApplicationService {
  constructor(
    @Inject(AUTOMATION_RULE_REPOSITORY)
    private readonly ruleRepo: IAutomationRuleRepository,
  ) {}

  async createRule(data: { name: string; trigger: string; config: Record<string, unknown> }) {
    return this.ruleRepo.create(data);
  }

  async updateRule(id: string, data: { name?: string; config?: Record<string, unknown>; isActive?: boolean }) {
    const rule = await this.ruleRepo.findById(id);
    if (!rule) throw new NotFoundException('Rule not found');
    return this.ruleRepo.update(id, data);
  }

  async deleteRule(id: string) {
    const rule = await this.ruleRepo.findById(id);
    if (!rule) throw new NotFoundException('Rule not found');
    await this.ruleRepo.delete(id);
  }

  async getRules() {
    return this.ruleRepo.findMany();
  }

  async getRule(id: string) {
    const rule = await this.ruleRepo.findById(id);
    if (!rule) throw new NotFoundException('Rule not found');
    return rule;
  }
}
