import { Faculty } from '@prisma/client';

export interface IFacultyRepository {
  findById(id: string): Promise<Faculty | null>;
  findByCode(code: string): Promise<Faculty | null>;
  findMany(params: { search?: string; isActive?: boolean; page?: number; limit?: number }): Promise<{ data: Faculty[]; total: number }>;
  create(data: { name: string; code: string; description?: string }): Promise<Faculty>;
  update(id: string, data: Partial<Faculty>): Promise<Faculty>;
  softDelete(id: string): Promise<void>;
}

export const FACULTY_REPOSITORY = 'FACULTY_REPOSITORY';
