import { DuplicateFlag } from '@prisma/client';

export interface IDuplicateFlagRepository {
  create(data: {
    contactId: string;
    potentialDuplicateId: string;
    reason: string;
  }): Promise<DuplicateFlag>;
  findPendingByContactId(contactId: string): Promise<DuplicateFlag[]>;
  resolve(id: string, resolvedById: string): Promise<void>;
}

export const DUPLICATE_FLAG_REPOSITORY = 'DUPLICATE_FLAG_REPOSITORY';
