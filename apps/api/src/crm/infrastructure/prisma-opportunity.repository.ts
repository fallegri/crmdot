import { Injectable } from '@nestjs/common';
import { Opportunity } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { IOpportunityRepository } from '../domain/opportunity.repository';

@Injectable()
export class PrismaOpportunityRepository implements IOpportunityRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<Opportunity | null> {
    return this.prisma.opportunity.findUnique({
      where: { id },
      include: { contact: true, program: true, pipelineStage: true, owner: { select: { id: true, firstName: true, lastName: true, email: true } } },
    });
  }

  async findMany(params: {
    contactId?: string; programId?: string; ownerId?: string;
    pipelineStageId?: string; source?: string; isEnrolled?: boolean;
    search?: string; page?: number; limit?: number;
  }): Promise<{ data: Opportunity[]; total: number }> {
    const page = params.page || 1;
    const limit = params.limit || 50;
    const skip = (page - 1) * limit;
    const where: any = {};

    if (params.contactId) where.contactId = params.contactId;
    if (params.programId) where.programId = params.programId;
    if (params.ownerId) where.ownerId = params.ownerId;
    if (params.pipelineStageId) where.pipelineStageId = params.pipelineStageId;
    if (params.source) where.source = params.source;
    if (params.isEnrolled !== undefined) where.isEnrolled = params.isEnrolled;

    if (params.search) {
      where.OR = [
        { contact: { firstName: { contains: params.search, mode: 'insensitive' } } },
        { contact: { lastName: { contains: params.search, mode: 'insensitive' } } },
        { contact: { email: { contains: params.search, mode: 'insensitive' } } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.opportunity.findMany({
        where, skip, take: limit, orderBy: { createdAt: 'desc' },
        include: { contact: true, program: true, pipelineStage: true, owner: { select: { id: true, firstName: true, lastName: true, email: true } } },
      }),
      this.prisma.opportunity.count({ where }),
    ]);
    return { data, total };
  }

  async create(data: {
    contactId: string; programId: string; cohortId?: string;
    pipelineStageId: string; ownerId?: string;
    source?: string; campaignId?: string; channel?: string; notes?: string;
  }): Promise<Opportunity> {
    return this.prisma.opportunity.create({
      data: {
        contactId: data.contactId,
        programId: data.programId,
        cohortId: data.cohortId,
        pipelineStageId: data.pipelineStageId,
        ownerId: data.ownerId,
        source: data.source as any || 'MANUAL',
        campaignId: data.campaignId,
        channel: data.channel,
        notes: data.notes,
      },
    });
  }

  async update(id: string, data: Partial<Opportunity>): Promise<Opportunity> {
    return this.prisma.opportunity.update({ where: { id }, data });
  }
}
