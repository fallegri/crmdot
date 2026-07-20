import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { ICampaignRepository, CAMPAIGN_REPOSITORY } from '../domain/campaign.repository';

@Injectable()
export class CampaignsApplicationService {
  constructor(
    @Inject(CAMPAIGN_REPOSITORY)
    private readonly campaignRepo: ICampaignRepository,
  ) {}

  async create(data: {
    name: string; description?: string; channel?: string; source?: string;
    cost?: number; startDate?: Date; endDate?: Date;
  }) {
    return this.campaignRepo.create(data);
  }

  async update(id: string, data: {
    name?: string; description?: string; channel?: string; source?: string;
    cost?: number; isActive?: boolean;
  }) {
    const campaign = await this.campaignRepo.findById(id);
    if (!campaign) throw new NotFoundException('Campaign not found');
    return this.campaignRepo.update(id, data as any);
  }

  async delete(id: string) {
    const campaign = await this.campaignRepo.findById(id);
    if (!campaign) throw new NotFoundException('Campaign not found');
    await this.campaignRepo.softDelete(id);
  }

  async list(params: { search?: string; isActive?: boolean; page?: number; limit?: number }) {
    return this.campaignRepo.findMany(params);
  }

  async get(id: string) {
    const campaign = await this.campaignRepo.findById(id);
    if (!campaign) throw new NotFoundException('Campaign not found');
    return campaign;
  }

  async getMetrics(id: string) {
    const campaign = await this.campaignRepo.findById(id);
    if (!campaign) throw new NotFoundException('Campaign not found');
    return this.campaignRepo.getMetrics(id);
  }
}
