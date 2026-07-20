import { Injectable } from '@nestjs/common';
import { Cohort } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { ICohortRepository } from '../domain/cohort.repository';

@Injectable()
export class PrismaCohortRepository implements ICohortRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<Cohort | null> {
    return this.prisma.cohort.findUnique({ where: { id }, include: { program: true } });
  }

  async findByCode(code: string): Promise<Cohort | null> {
    return this.prisma.cohort.findUnique({ where: { code } });
  }

  async findMany(params: {
    programId?: string;
    isActive?: boolean;
    page?: number;
    limit?: number;
  }): Promise<{ data: Cohort[]; total: number }> {
    const page = params.page || 1;
    const limit = params.limit || 50;
    const skip = (page - 1) * limit;
    const where: any = {};

    if (params.programId) where.programId = params.programId;
    if (params.isActive !== undefined) where.isActive = params.isActive;

    const [data, total] = await Promise.all([
      this.prisma.cohort.findMany({
        where,
        skip,
        take: limit,
        orderBy: { startDate: 'desc' },
        include: { program: true },
      }),
      this.prisma.cohort.count({ where }),
    ]);
    return { data, total };
  }

  async create(data: {
    programId: string;
    name: string;
    code: string;
    startDate?: Date;
    endDate?: Date;
    enrollmentEnd?: Date;
    quota?: number;
  }): Promise<Cohort> {
    return this.prisma.cohort.create({ data });
  }

  async update(id: string, data: Partial<Cohort>): Promise<Cohort> {
    return this.prisma.cohort.update({ where: { id }, data });
  }

  async softDelete(id: string): Promise<void> {
    await this.prisma.cohort.update({ where: { id }, data: { isActive: false } });
  }
}
