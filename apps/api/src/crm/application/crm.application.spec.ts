import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { CrmApplicationService } from './crm.application';

describe('CrmApplicationService', () => {
  let service: CrmApplicationService;
  let contactRepo: any;
  let oppRepo: any;
  let stageRepo: any;
  let advisorProgramRepo: any;
  let dupFlagRepo: any;
  let activityRepo: any;

  beforeEach(async () => {
    contactRepo = {
      findById: jest.fn(),
      findByIdentityDocument: jest.fn(),
      findByEmail: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    };
    oppRepo = {
      findById: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    };
    stageRepo = {
      findById: jest.fn(),
      findByName: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    };
    advisorProgramRepo = {
      findByProgramId: jest.fn(),
      findByAdvisorId: jest.fn(),
      getRoundRobinAdvisor: jest.fn(),
      assign: jest.fn(),
      unassign: jest.fn(),
    };
    dupFlagRepo = {
      create: jest.fn(),
      findPendingByContactId: jest.fn(),
      resolve: jest.fn(),
    };
    activityRepo = {
      create: jest.fn(),
      findById: jest.fn(),
      findByOpportunityId: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CrmApplicationService,
        { provide: 'CONTACT_REPOSITORY', useValue: contactRepo },
        { provide: 'OPPORTUNITY_REPOSITORY', useValue: oppRepo },
        { provide: 'PIPELINE_STAGE_REPOSITORY', useValue: stageRepo },
        { provide: 'ADVISOR_PROGRAM_REPOSITORY', useValue: advisorProgramRepo },
        { provide: 'DUPLICATE_FLAG_REPOSITORY', useValue: dupFlagRepo },
        { provide: 'ACTIVITY_REPOSITORY', useValue: activityRepo },
      ],
    }).compile();

    service = module.get<CrmApplicationService>(CrmApplicationService);
  });

  describe('findOrCreateContact', () => {
    it('should return existing contact by identity document', async () => {
      const existing = { id: 'c1', firstName: 'Juan', identityDocument: 'DNI123' };
      contactRepo.findByIdentityDocument.mockResolvedValue(existing);

      const result = await service.findOrCreateContact({
        firstName: 'Juan', lastName: 'Perez', identityDocument: 'DNI123',
      });
      expect(result.contact.id).toBe('c1');
      expect(result.isNew).toBe(false);
    });

    it('should return existing contact by email', async () => {
      contactRepo.findByIdentityDocument.mockResolvedValue(null);
      const existing = { id: 'c2', email: 'juan@test.com' };
      contactRepo.findByEmail.mockResolvedValue(existing);

      const result = await service.findOrCreateContact({
        firstName: 'Juan', lastName: 'Perez', email: 'juan@test.com',
      });
      expect(result.isNew).toBe(false);
    });

    it('should create new contact when no match found', async () => {
      contactRepo.findByIdentityDocument.mockResolvedValue(null);
      contactRepo.findByEmail.mockResolvedValue(null);
      contactRepo.findMany.mockResolvedValue({ data: [], total: 0 });
      contactRepo.create.mockResolvedValue({ id: 'c3', firstName: 'New' });

      const result = await service.findOrCreateContact({
        firstName: 'New', lastName: 'Contact', email: 'new@test.com',
      });
      expect(result.isNew).toBe(true);
      expect(result.contact.id).toBe('c3');
    });

    it('should flag potential duplicate by phone', async () => {
      contactRepo.findByIdentityDocument.mockResolvedValue(null);
      contactRepo.findByEmail.mockResolvedValue(null);
      contactRepo.findMany.mockResolvedValue({ data: [{ id: 'existing', phone: '123456789' }], total: 1 });
      contactRepo.create.mockResolvedValue({ id: 'c4', firstName: 'Test' });
      dupFlagRepo.create.mockResolvedValue({ id: 'flag1' });

      const result = await service.findOrCreateContact({
        firstName: 'Test', lastName: 'User', phone: '123456789',
      });
      expect(result.duplicateFlags).toBeDefined();
    });
  });

  describe('createOpportunity', () => {
    it('should create opportunity with auto-assignment', async () => {
      contactRepo.findById.mockResolvedValue({ id: 'c1' });
      stageRepo.findMany.mockResolvedValue([{ id: 's1', displayOrder: 0 }]);
      advisorProgramRepo.getRoundRobinAdvisor.mockResolvedValue({ advisorId: 'a1' });
      oppRepo.create.mockResolvedValue({ id: 'opp1', ownerId: 'a1' });

      const result = await service.createOpportunity({
        contactId: 'c1', programId: 'p1',
      });
      expect(result.ownerId).toBe('a1');
    });

    it('should throw if contact not found', async () => {
      contactRepo.findById.mockResolvedValue(null);
      await expect(service.createOpportunity({ contactId: 'bad', programId: 'p1' }))
        .rejects.toThrow(NotFoundException);
    });
  });

  describe('transitionStage', () => {
    it('should transition opportunity stage', async () => {
      oppRepo.findById.mockResolvedValue({ id: 'opp1', pipelineStageId: 's1' });
      stageRepo.findById.mockResolvedValue({ id: 's2', isActive: true });

      await service.transitionStage('opp1', 's2', 'actor1');
      expect(oppRepo.update).toHaveBeenCalledWith('opp1', { pipelineStageId: 's2' });
    });
  });

  describe('enrollOpportunity', () => {
    it('should enroll opportunity', async () => {
      oppRepo.findById.mockResolvedValue({ id: 'opp1', isEnrolled: false });
      await service.enrollOpportunity('opp1', 'actor1', 'Nota de inscripción');
      expect(oppRepo.update).toHaveBeenCalledWith('opp1', expect.objectContaining({ isEnrolled: true }));
    });

    it('should throw if already enrolled', async () => {
      oppRepo.findById.mockResolvedValue({ id: 'opp1', isEnrolled: true });
      await expect(service.enrollOpportunity('opp1', 'a1')).rejects.toThrow(ConflictException);
    });
  });
});
