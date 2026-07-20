import { Opportunity } from '@prisma/client';

export interface IOpportunityRepository {
  findById(id: string): Promise<Opportunity | null>;
  findMany(params: {
    contactId?: string;
    programId?: string;
    ownerId?: string;
    pipelineStageId?: string;
    source?: string;
    isEnrolled?: boolean;
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<{ data: Opportunity[]; total: number }>;
  create(data: {
    contactId: string;
    programId: string;
    cohortId?: string;
    pipelineStageId: string;
    ownerId?: string;
    source?: string;
    campaignId?: string;
    channel?: string;
    notes?: string;
  }): Promise<Opportunity>;
  update(id: string, data: Partial<Opportunity>): Promise<Opportunity>;
}

export const OPPORTUNITY_REPOSITORY = 'OPPORTUNITY_REPOSITORY';
