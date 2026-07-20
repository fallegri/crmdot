import { Cohort } from '@prisma/client';

export interface ICohortRepository {
  findById(id: string): Promise<Cohort | null>;
  findByCode(code: string): Promise<Cohort | null>;
  findMany(params: {
    programId?: string;
    isActive?: boolean;
    page?: number;
    limit?: number;
  }): Promise<{ data: Cohort[]; total: number }>;
  create(data: {
    programId: string;
    name: string;
    code: string;
    startDate?: Date;
    endDate?: Date;
    enrollmentEnd?: Date;
    quota?: number;
  }): Promise<Cohort>;
  update(id: string, data: Partial<Cohort>): Promise<Cohort>;
  softDelete(id: string): Promise<void>;
}

export const COHORT_REPOSITORY = 'COHORT_REPOSITORY';
