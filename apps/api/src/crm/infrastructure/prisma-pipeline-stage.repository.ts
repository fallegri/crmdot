import { Injectable } from '@nestjs/common';
import { PipelineStage } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { IPipelineStageRepository } from '../domain/pipeline-stage.repository';

@Injectable()
export class PrismaPipelineStageRepository implements IPipelineStageRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<PipelineStage | null> {
    return this.prisma.pipelineStage.findUnique({ where: { id } });
  }

  async findByName(name: string): Promise<PipelineStage | null> {
    return this.prisma.pipelineStage.findUnique({ where: { name } });
  }

  async findMany(isActiveOnly?: boolean): Promise<PipelineStage[]> {
    const where: any = {};
    if (isActiveOnly) where.isActive = true;
    return this.prisma.pipelineStage.findMany({ where, orderBy: { displayOrder: 'asc' } });
  }

  async create(data: { name: string; displayOrder: number; isTerminal?: boolean; color?: string }): Promise<PipelineStage> {
    return this.prisma.pipelineStage.create({ data });
  }

  async update(id: string, data: { name?: string; displayOrder?: number; isTerminal?: boolean; isActive?: boolean; color?: string }): Promise<PipelineStage> {
    return this.prisma.pipelineStage.update({ where: { id }, data });
  }

  async reorder(stages: { id: string; displayOrder: number }[]): Promise<void> {
    for (const stage of stages) {
      await this.prisma.pipelineStage.update({
        where: { id: stage.id },
        data: { displayOrder: stage.displayOrder },
      });
    }
  }
}
