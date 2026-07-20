import { Program } from '@prisma/client';

export interface IProgramRepository {
  findById(id: string): Promise<Program | null>;
  findByCode(code: string): Promise<Program | null>;
  findMany(params: {
    facultyId?: string;
    modality?: string;
    search?: string;
    isActive?: boolean;
    page?: number;
    limit?: number;
  }): Promise<{ data: Program[]; total: number }>;
  create(data: {
    facultyId: string;
    name: string;
    code: string;
    description?: string;
    modality: string;
    duration?: string;
    price?: number;
    currency?: string;
    hasScholarship?: boolean;
    scholarshipInfo?: string;
    quota?: number;
  }): Promise<Program>;
  update(id: string, data: Partial<Program>): Promise<Program>;
  softDelete(id: string): Promise<void>;
}

export const PROGRAM_REPOSITORY = 'PROGRAM_REPOSITORY';
