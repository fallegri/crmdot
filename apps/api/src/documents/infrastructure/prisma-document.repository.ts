import { Injectable } from '@nestjs/common';
import { Document } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { IDocumentRepository } from '../domain/document.repository';

@Injectable()
export class PrismaDocumentRepository implements IDocumentRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<Document | null> {
    return this.prisma.document.findUnique({ where: { id } });
  }

  async findByOpportunity(opportunityId: string): Promise<Document[]> {
    return this.prisma.document.findMany({ where: { opportunityId }, orderBy: { uploadedAt: 'desc' } });
  }

  async create(data: {
    name: string; type?: string; url: string;
    description?: string; opportunityId: string; uploadedBy: string;
  }): Promise<Document> {
    return this.prisma.document.create({ data });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.document.delete({ where: { id } });
  }
}
