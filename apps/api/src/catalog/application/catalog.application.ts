import { Injectable, Inject, ConflictException, NotFoundException } from '@nestjs/common';
import { IFacultyRepository, FACULTY_REPOSITORY } from '../domain/faculty.repository';
import { IProgramRepository, PROGRAM_REPOSITORY } from '../domain/program.repository';
import { ICohortRepository, COHORT_REPOSITORY } from '../domain/cohort.repository';

@Injectable()
export class CatalogApplicationService {
  constructor(
    @Inject(FACULTY_REPOSITORY)
    private readonly facultyRepo: IFacultyRepository,
    @Inject(PROGRAM_REPOSITORY)
    private readonly programRepo: IProgramRepository,
    @Inject(COHORT_REPOSITORY)
    private readonly cohortRepo: ICohortRepository,
  ) {}

  async createFaculty(data: { name: string; code: string; description?: string }) {
    const existing = await this.facultyRepo.findByCode(data.code);
    if (existing) throw new ConflictException('Faculty code already exists');
    return this.facultyRepo.create(data);
  }

  async updateFaculty(id: string, data: { name?: string; code?: string; description?: string; isActive?: boolean }) {
    const faculty = await this.facultyRepo.findById(id);
    if (!faculty) throw new NotFoundException('Faculty not found');
    if (data.code && data.code !== faculty.code) {
      const existing = await this.facultyRepo.findByCode(data.code);
      if (existing) throw new ConflictException('Faculty code already exists');
    }
    return this.facultyRepo.update(id, data);
  }

  async getFaculties(params: { search?: string; isActive?: boolean; page?: number; limit?: number }) {
    return this.facultyRepo.findMany(params);
  }

  async getFaculty(id: string) {
    const faculty = await this.facultyRepo.findById(id);
    if (!faculty) throw new NotFoundException('Faculty not found');
    return faculty;
  }

  async createProgram(data: {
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
  }) {
    const faculty = await this.facultyRepo.findById(data.facultyId);
    if (!faculty) throw new NotFoundException('Faculty not found');
    const existing = await this.programRepo.findByCode(data.code);
    if (existing) throw new ConflictException('Program code already exists');
    return this.programRepo.create(data);
  }

  async updateProgram(id: string, data: Partial<{
    name: string; code: string; description?: string;
    duration?: string; price?: number; currency?: string;
    hasScholarship?: boolean; scholarshipInfo?: string; quota?: number; isActive?: boolean;
  }> & { modality?: string }) {
    const program = await this.programRepo.findById(id);
    if (!program) throw new NotFoundException('Program not found');
    if (data.code && data.code !== program.code) {
      const existing = await this.programRepo.findByCode(data.code);
      if (existing) throw new ConflictException('Program code already exists');
    }
    return this.programRepo.update(id, data as any);
  }

  async getPrograms(params: {
    facultyId?: string; modality?: string; search?: string;
    isActive?: boolean; page?: number; limit?: number;
  }) {
    return this.programRepo.findMany(params);
  }

  async getProgram(id: string) {
    const program = await this.programRepo.findById(id);
    if (!program) throw new NotFoundException('Program not found');
    return program;
  }

  async createCohort(data: {
    programId: string; name: string; code: string;
    startDate?: Date; endDate?: Date; enrollmentEnd?: Date; quota?: number;
  }) {
    const program = await this.programRepo.findById(data.programId);
    if (!program) throw new NotFoundException('Program not found');
    const existing = await this.cohortRepo.findByCode(data.code);
    if (existing) throw new ConflictException('Cohort code already exists');
    return this.cohortRepo.create(data);
  }

  async updateCohort(id: string, data: Partial<{
    name: string; code: string; startDate?: Date; endDate?: Date;
    enrollmentEnd?: Date; quota?: number; isActive?: boolean;
  }>) {
    const cohort = await this.cohortRepo.findById(id);
    if (!cohort) throw new NotFoundException('Cohort not found');
    if (data.code && data.code !== cohort.code) {
      const existing = await this.cohortRepo.findByCode(data.code);
      if (existing) throw new ConflictException('Cohort code already exists');
    }
    return this.cohortRepo.update(id, data);
  }

  async getCohorts(params: { programId?: string; isActive?: boolean; page?: number; limit?: number }) {
    return this.cohortRepo.findMany(params);
  }

  async getCohort(id: string) {
    const cohort = await this.cohortRepo.findById(id);
    if (!cohort) throw new NotFoundException('Cohort not found');
    return cohort;
  }
}
