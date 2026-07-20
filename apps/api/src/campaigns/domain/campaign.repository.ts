import { Campaign } from '@prisma/client';

export interface ICampaignRepository {
  findById(id: string): Promise<Campaign | null>;
  findMany(params: { search?: string; isActive?: boolean; page?: number; limit?: number }): Promise<{ data: Campaign[]; total: number }>;
  create(data: {
    name: string; description?: string; channel?: string; source?: string;
    cost?: number; startDate?: Date; endDate?: Date;
  }): Promise<Campaign>;
  update(id: string, data: Partial<Campaign>): Promise<Campaign>;
  softDelete(id: string): Promise<void>;
  getMetrics(id: string): Promise<{ totalLeads: number; totalEnrollments: number; costPerLead: number | null; costPerEnrollment: number | null }>;
}

export const CAMPAIGN_REPOSITORY = 'CAMPAIGN_REPOSITORY';
