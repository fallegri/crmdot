import { Injectable } from '@nestjs/common';
import { Faculty } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { IFacultyRepository } from '../domain/faculty.repository';

@Injectable()
export class PrismaFacultyRepository implements IFacultyRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<Faculty | null> {
    return this.prisma.faculty.findUnique({ where: { id } });
  }

  async findByCode(code: string): Promise<Faculty | null> {
    return this.prisma.faculty.findUnique({ where: { code } });
  }

  async findMany(params: {
    search?: string;
    isActive?: boolean;
    page?: number;
    limit?: number;
  }): Promise<{ data: Faculty[]; total: number }> {
    const page = params.page || 1;
    const limit = params.limit || 50;
    const skip = (page - 1) * limit;
    const where: any = {};

    if (params.search) {
      where.OR = [
        { name: { contains: params.search, mode: 'insensitive' } },
        { code: { contains: params.search, mode: 'insensitive' } },
      ];
    }
    if (params.isActive !== undefined) where.isActive = params.isActive;

    const [data, total] = await Promise.all([
      this.prisma.faculty.findMany({ where, skip, take: limit, orderBy: { name: 'asc' } }),
      this.prisma.faculty.count({ where }),
    ]);
    return { data, total };
  }

  async create(data: { name: string; code: string; description?: string }): Promise<Faculty> {
    return this.prisma.faculty.create({ data });
  }

  async update(id: string, data: Partial<Faculty>): Promise<Faculty> {
    return this.prisma.faculty.update({ where: { id }, data });
  }

  async softDelete(id: string): Promise<void> {
    await this.prisma.faculty.update({ where: { id }, data: { isActive: false } });
  }
}
