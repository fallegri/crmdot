import { Document } from '@prisma/client';

export interface IDocumentRepository {
  findById(id: string): Promise<Document | null>;
  findByOpportunity(opportunityId: string): Promise<Document[]>;
  create(data: {
    name: string; type?: string; url: string;
    description?: string; opportunityId: string; uploadedBy: string;
  }): Promise<Document>;
  delete(id: string): Promise<void>;
}

export const DOCUMENT_REPOSITORY = 'DOCUMENT_REPOSITORY';
