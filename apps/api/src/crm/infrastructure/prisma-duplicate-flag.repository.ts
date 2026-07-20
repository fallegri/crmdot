import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { IDuplicateFlagRepository } from '../domain/duplicate-flag.repository';

@Injectable()
export class PrismaDuplicateFlagRepository implements IDuplicateFlagRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: { contactId: string; potentialDuplicateId: string; reason: string }) {
    return this.prisma.duplicateFlag.create({ data });
  }

  async findPendingByContactId(contactId: string) {
    return this.prisma.duplicateFlag.findMany({
      where: { contactId, isResolved: false },
      include: { potentialDuplicate: true },
    });
  }

  async resolve(id: string, resolvedById: string) {
    await this.prisma.duplicateFlag.update({
      where: { id },
      data: { isResolved: true, resolvedAt: new Date(), resolvedById },
    });
  }
}
