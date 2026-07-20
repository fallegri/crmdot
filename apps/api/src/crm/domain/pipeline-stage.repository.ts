import { PipelineStage } from '@prisma/client';

export interface IPipelineStageRepository {
  findById(id: string): Promise<PipelineStage | null>;
  findByName(name: string): Promise<PipelineStage | null>;
  findMany(isActiveOnly?: boolean): Promise<PipelineStage[]>;
  create(data: { name: string; displayOrder: number; isTerminal?: boolean; color?: string }): Promise<PipelineStage>;
  update(id: string, data: { name?: string; displayOrder?: number; isTerminal?: boolean; isActive?: boolean; color?: string }): Promise<PipelineStage>;
  reorder(stages: { id: string; displayOrder: number }[]): Promise<void>;
}

export const PIPELINE_STAGE_REPOSITORY = 'PIPELINE_STAGE_REPOSITORY';
