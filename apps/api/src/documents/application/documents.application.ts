import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { IDocumentRepository, DOCUMENT_REPOSITORY } from '../domain/document.repository';

@Injectable()
export class DocumentsApplicationService {
  constructor(
    @Inject(DOCUMENT_REPOSITORY)
    private readonly repo: IDocumentRepository,
  ) {}

  async create(data: {
    name: string; type?: string; url: string;
    description?: string; opportunityId: string; uploadedBy: string;
  }) {
    return this.repo.create(data);
  }

  async listByOpportunity(opportunityId: string) {
    return this.repo.findByOpportunity(opportunityId);
  }

  async delete(id: string) {
    const doc = await this.repo.findById(id);
    if (!doc) throw new NotFoundException('Document not found');
    await this.repo.delete(id);
  }
}
