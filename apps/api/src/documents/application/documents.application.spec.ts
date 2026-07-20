import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { DocumentsApplicationService } from './documents.application';

describe('DocumentsApplicationService', () => {
  let service: DocumentsApplicationService;
  let repo: any;

  beforeEach(async () => {
    repo = {
      findById: jest.fn(),
      findByOpportunity: jest.fn(),
      create: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DocumentsApplicationService,
        { provide: 'DOCUMENT_REPOSITORY', useValue: repo },
      ],
    }).compile();

    service = module.get<DocumentsApplicationService>(DocumentsApplicationService);
  });

  it('should create a document', async () => {
    repo.create.mockResolvedValue({ id: 'd1', name: 'Contract.pdf' });
    const result = await service.create({
      name: 'Contract.pdf', url: 'http://example.com/doc', opportunityId: 'o1', uploadedBy: 'u1',
    });
    expect(result.name).toBe('Contract.pdf');
  });

  it('should list documents by opportunity', async () => {
    repo.findByOpportunity.mockResolvedValue([{ id: 'd1', name: 'Doc.pdf' }]);
    const result = await service.listByOpportunity('o1');
    expect(result).toHaveLength(1);
  });

  it('should throw on delete if not found', async () => {
    repo.findById.mockResolvedValue(null);
    await expect(service.delete('bad')).rejects.toThrow(NotFoundException);
  });
});
