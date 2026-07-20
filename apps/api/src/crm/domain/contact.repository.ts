import { Contact } from '@prisma/client';

export interface IContactRepository {
  findById(id: string): Promise<Contact | null>;
  findByIdentityDocument(doc: string): Promise<Contact | null>;
  findByEmail(email: string): Promise<Contact | null>;
  findMany(params: {
    search?: string;
    page?: number;
    limit?: number;
  }): Promise<{ data: Contact[]; total: number }>;
  create(data: {
    firstName: string;
    lastName: string;
    identityDocument?: string;
    email?: string;
    phone?: string;
    alternativePhone?: string;
    city?: string;
    province?: string;
    country?: string;
    birthDate?: Date;
    gender?: string;
    notes?: string;
  }): Promise<Contact>;
  update(id: string, data: Partial<Contact>): Promise<Contact>;
}

export const CONTACT_REPOSITORY = 'CONTACT_REPOSITORY';
