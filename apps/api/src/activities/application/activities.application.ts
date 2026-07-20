import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { IActivityRepository, ACTIVITY_REPOSITORY } from '../domain/activity.repository';
import { IOpportunityRepository, OPPORTUNITY_REPOSITORY } from '../../crm/domain/opportunity.repository';

@Injectable()
export class ActivitiesApplicationService {
  constructor(
    @Inject(ACTIVITY_REPOSITORY)
    private readonly activityRepo: IActivityRepository,
    @Inject(OPPORTUNITY_REPOSITORY)
    private readonly oppRepo: IOpportunityRepository,
  ) {}

  async addActivity(data: {
    opportunityId: string;
    type: string;
    description: string;
    note?: string;
    actorId?: string;
    metadata?: Record<string, unknown>;
  }) {
    const opp = await this.oppRepo.findById(data.opportunityId);
    if (!opp) throw new NotFoundException('Opportunity not found');
    return this.activityRepo.create(data);
  }

  async getActivities(opportunityId: string, params?: { page?: number; limit?: number }) {
    const opp = await this.oppRepo.findById(opportunityId);
    if (!opp) throw new NotFoundException('Opportunity not found');
    return this.activityRepo.findByOpportunityId(opportunityId, params);
  }

  async logStageChange(data: {
    opportunityId: string;
    fromStage: string;
    toStage: string;
    actorId?: string;
    note?: string;
  }) {
    return this.activityRepo.create({
      opportunityId: data.opportunityId,
      type: 'STAGE_CHANGE',
      description: `Stage changed from "${data.fromStage}" to "${data.toStage}"`,
      note: data.note,
      actorId: data.actorId,
      metadata: { fromStage: data.fromStage, toStage: data.toStage },
    });
  }
}
