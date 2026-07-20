import { Injectable } from '@nestjs/common';
import { Program } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { IProgramRepository } from '../domain/program.repository';

@Injectable()
export class PrismaProgramRepository implements IProgramRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<Program | null> {
    return this.prisma.program.findUnique({ where: { id }, include: { faculty: true } });
  }

  async findByCode(code: string): Promise<Program | null> {
    return this.prisma.program.findUnique({ where: { code } });
  }

  async findMany(params: {
    facultyId?: string;
    modality?: string;
    search?: string;
    isActive?: boolean;
    page?: number;
    limit?: number;
  }): Promise<{ data: Program[]; total: number }> {
    const page = params.page || 1;
    const limit = params.limit || 50;
    const skip = (page - 1) * limit;
    const where: any = {};

    if (params.facultyId) where.facultyId = params.facultyId;
    if (params.modality) where.modality = params.modality;
    if (params.search) {
      where.OR = [
        { name: { contains: params.search, mode: 'insensitive' } },
        { code: { contains: params.search, mode: 'insensitive' } },
      ];
    }
    if (params.isActive !== undefined) where.isActive = params.isActive;

    const [data, total] = await Promise.all([
      this.prisma.program.findMany({
        where,
        skip,
        take: limit,
        orderBy: { name: 'asc' },
        include: { faculty: true },
      }),
      this.prisma.program.count({ where }),
    ]);
    return { data, total };
  }

  async create(data: {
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
  }): Promise<Program> {
    return this.prisma.program.create({
      data: {
        facultyId: data.facultyId,
        name: data.name,
        code: data.code,
        description: data.description,
        modality: data.modality as any,
        duration: data.duration,
        price: data.price,
        currency: data.currency || 'ARS',
        hasScholarship: data.hasScholarship || false,
        scholarshipInfo: data.scholarshipInfo,
        quota: data.quota,
      },
    });
  }

  async update(id: string, data: Partial<Program>): Promise<Program> {
    return this.prisma.program.update({ where: { id }, data });
  }

  async softDelete(id: string): Promise<void> {
    await this.prisma.program.update({ where: { id }, data: { isActive: false } });
  }
}
