import { Injectable } from '@nestjs/common';
import { Campaign } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { ICampaignRepository } from '../domain/campaign.repository';

@Injectable()
export class PrismaCampaignRepository implements ICampaignRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<Campaign | null> {
    return this.prisma.campaign.findUnique({ where: { id } });
  }

  async findMany(params: {
    search?: string; isActive?: boolean; page?: number; limit?: number;
  }): Promise<{ data: Campaign[]; total: number }> {
    const page = params.page || 1;
    const limit = params.limit || 50;
    const skip = (page - 1) * limit;
    const where: any = {};

    if (params.search) {
      where.OR = [
        { name: { contains: params.search, mode: 'insensitive' } },
        { channel: { contains: params.search, mode: 'insensitive' } },
      ];
    }
    if (params.isActive !== undefined) where.isActive = params.isActive;

    const [data, total] = await Promise.all([
      this.prisma.campaign.findMany({ where, skip, take: limit, orderBy: { createdAt: 'desc' } }),
      this.prisma.campaign.count({ where }),
    ]);
    return { data, total };
  }

  async create(data: {
    name: string; description?: string; channel?: string; source?: string;
    cost?: number; startDate?: Date; endDate?: Date;
  }): Promise<Campaign> {
    return this.prisma.campaign.create({
      data: { ...data, cost: data.cost || 0 },
    });
  }

  async update(id: string, data: Partial<Campaign>): Promise<Campaign> {
    return this.prisma.campaign.update({ where: { id }, data });
  }

  async softDelete(id: string): Promise<void> {
    await this.prisma.campaign.update({ where: { id }, data: { isActive: false } });
  }

  async getMetrics(id: string): Promise<{
    totalLeads: number; totalEnrollments: number;
    costPerLead: number | null; costPerEnrollment: number | null;
  }> {
    const campaign = await this.prisma.campaign.findUnique({ where: { id } });
    if (!campaign) throw new Error('Campaign not found');

    const totalLeads = await this.prisma.opportunity.count({
      where: { campaignId: id },
    });

    const totalEnrollments = await this.prisma.opportunity.count({
      where: { campaignId: id, isEnrolled: true },
    });

    const cost = Number(campaign.cost || 0);
    const costPerLead = totalLeads > 0 ? cost / totalLeads : null;
    const costPerEnrollment = totalEnrollments > 0 ? cost / totalEnrollments : null;

    return { totalLeads, totalEnrollments, costPerLead, costPerEnrollment };
  }
}
