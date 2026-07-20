import { Injectable } from '@nestjs/common';
import { Contact } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { IContactRepository } from '../domain/contact.repository';

@Injectable()
export class PrismaContactRepository implements IContactRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<Contact | null> {
    return this.prisma.contact.findUnique({ where: { id } });
  }

  async findByIdentityDocument(doc: string): Promise<Contact | null> {
    return this.prisma.contact.findUnique({ where: { identityDocument: doc } });
  }

  async findByEmail(email: string): Promise<Contact | null> {
    return this.prisma.contact.findUnique({ where: { email } });
  }

  async findMany(params: {
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<{ data: Contact[]; total: number }> {
    const page = params.page || 1;
    const limit = params.limit || 50;
    const skip = (page - 1) * limit;
    const where: any = { isActive: true };

    if (params.search) {
      where.OR = [
        { firstName: { contains: params.search, mode: 'insensitive' } },
        { lastName: { contains: params.search, mode: 'insensitive' } },
        { email: { contains: params.search, mode: 'insensitive' } },
        { phone: { contains: params.search } },
        { identityDocument: { contains: params.search } },
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.contact.findMany({ where, skip, take: limit, orderBy: { createdAt: 'desc' } }),
      this.prisma.contact.count({ where }),
    ]);
    return { data, total };
  }

  async create(data: {
    firstName: string; lastName: string; identityDocument?: string;
    email?: string; phone?: string; alternativePhone?: string;
    city?: string; province?: string; country?: string;
    birthDate?: Date; gender?: string; notes?: string;
  }): Promise<Contact> {
    return this.prisma.contact.create({ data });
  }

  async update(id: string, data: Partial<Contact>): Promise<Contact> {
    return this.prisma.contact.update({ where: { id }, data });
  }
}
