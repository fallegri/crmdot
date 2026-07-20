import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import {
  IDashboardRepository, PipelineSummary, ConversionRate,
  SourceAnalytics, ChannelAnalytics, ForecastItem,
  ActivitySummary, UserPerformance,
} from '../domain/dashboard.repository';

@Injectable()
export class PrismaDashboardRepository implements IDashboardRepository {
  constructor(private readonly prisma: PrismaService) {}

  async getPipelineSummary(): Promise<PipelineSummary[]> {
    const stages = await this.prisma.pipelineStage.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: 'asc' },
    });

    const result: PipelineSummary[] = [];
    for (const stage of stages) {
      const opps = await this.prisma.opportunity.findMany({
        where: { pipelineStageId: stage.id },
        include: { program: { select: { price: true } } },
      });
      const count = opps.length;
      const totalValue = opps.reduce((sum, o) => sum + Number(o.program.price || 0), 0);
      result.push({
        stage: stage.name,
        stageId: stage.id,
        count,
        totalValue,
        probability: stage.probability || 0,
      });
    }
    return result;
  }

  async getConversionRates(from?: string, to?: string): Promise<ConversionRate[]> {
    const where: any = {};
    if (from) where.fromStageId = from;
    if (to) where.toStageId = to;

    const transitions = await this.prisma.stageTransition.findMany({
      where,
      include: { fromStage: true, toStage: true },
    });

    const grouped: Record<string, { fromStage: string; toStage: string; count: number }> = {};
    for (const t of transitions) {
      const key = `${t.fromStageId || 'none'}-${t.toStageId}`;
      if (!grouped[key]) {
        grouped[key] = { fromStage: t.fromStage?.name || 'START', toStage: t.toStage.name, count: 0 };
      }
      grouped[key].count++;
    }
    return Object.values(grouped);
  }

  async getSourceAnalytics(): Promise<SourceAnalytics[]> {
    const opps = await this.prisma.opportunity.groupBy({
      by: ['source'],
      _count: { id: true },
    });

    const result: SourceAnalytics[] = [];
    for (const o of opps) {
      const enrolled = await this.prisma.opportunity.count({
        where: { source: o.source, isEnrolled: true },
      });
      result.push({ source: o.source, count: o._count.id, enrolled });
    }
    return result;
  }

  async getChannelAnalytics(): Promise<ChannelAnalytics[]> {
    const opps = await this.prisma.opportunity.groupBy({
      by: ['channel'],
      _count: { id: true },
    });

    const result: ChannelAnalytics[] = [];
    for (const o of opps) {
      const enrolled = await this.prisma.opportunity.count({
        where: { channel: o.channel, isEnrolled: true },
      });
      result.push({ channel: o.channel, count: o._count.id, enrolled });
    }
    return result;
  }

  async getForecast(): Promise<ForecastItem[]> {
    const stages = await this.prisma.pipelineStage.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: 'asc' },
    });

    const result: ForecastItem[] = [];
    for (const stage of stages) {
      const opps = await this.prisma.opportunity.findMany({
        where: { pipelineStageId: stage.id },
        include: { program: { select: { price: true } } },
      });
      const count = opps.length;
      const totalValue = opps.reduce((sum, o) => sum + Number(o.program.price || 0), 0);
      const probability = stage.probability || 0;
      result.push({
        stage: stage.name,
        stageId: stage.id,
        count,
        totalValue,
        probability,
        weightedValue: totalValue * probability,
      });
    }
    return result;
  }

  async getActivitySummary(startDate?: Date, endDate?: Date): Promise<ActivitySummary[]> {
    const where: any = {};
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = startDate;
      if (endDate) where.createdAt.lte = endDate;
    }

    const activities = await this.prisma.activityEvent.groupBy({
      by: ['type'],
      where,
      _count: { id: true },
    });
    return activities.map((a) => ({ type: a.type, count: a._count.id }));
  }

  async getUserPerformance(): Promise<UserPerformance[]> {
    const users = await this.prisma.user.findMany();

    const result: UserPerformance[] = [];
    for (const u of users) {
      const oppCount = await this.prisma.opportunity.count({
        where: { ownerId: u.id },
      });
      const enrollCount = await this.prisma.opportunity.count({
        where: { ownerId: u.id, isEnrolled: true },
      });
      const activityCount = await this.prisma.activityEvent.count({
        where: { actorId: u.id },
      });
      result.push({
        userId: u.id,
        userName: `${u.firstName} ${u.lastName}`,
        opportunityCount: oppCount,
        enrollmentCount: enrollCount,
        activityCount,
      });
    }
    return result;
  }
}
