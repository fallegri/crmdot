import { ActivityEvent } from '@prisma/client';

export interface IActivityRepository {
  create(data: {
    opportunityId: string;
    type: string;
    description: string;
    note?: string;
    actorId?: string;
    metadata?: Record<string, unknown>;
  }): Promise<ActivityEvent>;
  findById(id: string): Promise<ActivityEvent | null>;
  findByOpportunityId(opportunityId: string, params?: { page?: number; limit?: number }): Promise<{ data: ActivityEvent[]; total: number }>;
}

export const ACTIVITY_REPOSITORY = 'ACTIVITY_REPOSITORY';
