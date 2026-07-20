import { Injectable } from '@nestjs/common';
import { ActivityEvent, Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { IActivityRepository } from '../domain/activity.repository';

@Injectable()
export class PrismaActivityRepository implements IActivityRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: {
    opportunityId: string;
    type: string;
    description: string;
    note?: string;
    actorId?: string;
    metadata?: Record<string, unknown>;
  }): Promise<ActivityEvent> {
    return this.prisma.activityEvent.create({
      data: {
        opportunityId: data.opportunityId,
        type: data.type,
        description: data.description,
        note: data.note,
        actorId: data.actorId,
        metadata: (data.metadata || undefined) as Prisma.InputJsonValue | undefined,
      },
    });
  }

  async findById(id: string): Promise<ActivityEvent | null> {
    return this.prisma.activityEvent.findUnique({ where: { id } });
  }

  async findByOpportunityId(
    opportunityId: string,
    params?: { page?: number; limit?: number },
  ): Promise<{ data: ActivityEvent[]; total: number }> {
    const page = params?.page || 1;
    const limit = params?.limit || 50;
    const skip = (page - 1) * limit;

    const where = { opportunityId };
    const [data, total] = await Promise.all([
      this.prisma.activityEvent.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.activityEvent.count({ where }),
    ]);
    return { data, total };
  }
}
