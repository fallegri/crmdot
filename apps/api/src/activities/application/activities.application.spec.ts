import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { ActivitiesApplicationService } from './activities.application';

describe('ActivitiesApplicationService', () => {
  let service: ActivitiesApplicationService;
  let activityRepo: any;
  let oppRepo: any;

  beforeEach(async () => {
    activityRepo = {
      create: jest.fn(),
      findById: jest.fn(),
      findByOpportunityId: jest.fn(),
    };
    oppRepo = {
      findById: jest.fn(),
      findMany: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ActivitiesApplicationService,
        { provide: 'ACTIVITY_REPOSITORY', useValue: activityRepo },
        { provide: 'OPPORTUNITY_REPOSITORY', useValue: oppRepo },
      ],
    }).compile();

    service = module.get<ActivitiesApplicationService>(ActivitiesApplicationService);
  });

  describe('addActivity', () => {
    it('should add activity to existing opportunity', async () => {
      oppRepo.findById.mockResolvedValue({ id: 'opp1' });
      activityRepo.create.mockResolvedValue({ id: 'act1', type: 'CALL', description: 'Llamada realizada' });

      const result = await service.addActivity({
        opportunityId: 'opp1',
        type: 'CALL',
        description: 'Llamada realizada',
        actorId: 'user1',
      });

      expect(result.id).toBe('act1');
      expect(result.type).toBe('CALL');
    });

    it('should throw if opportunity not found', async () => {
      oppRepo.findById.mockResolvedValue(null);
      await expect(service.addActivity({ opportunityId: 'bad', type: 'NOTE', description: 'test' }))
        .rejects.toThrow(NotFoundException);
    });
  });

  describe('getActivities', () => {
    it('should return activities for opportunity', async () => {
      oppRepo.findById.mockResolvedValue({ id: 'opp1' });
      activityRepo.findByOpportunityId.mockResolvedValue({ data: [{ id: 'act1' }], total: 1 });

      const result = await service.getActivities('opp1');
      expect(result.data).toHaveLength(1);
    });
  });

  describe('logStageChange', () => {
    it('should log stage change activity', async () => {
      activityRepo.create.mockResolvedValue({ id: 'act1' });

      const result = await service.logStageChange({
        opportunityId: 'opp1',
        fromStage: 'Nuevo',
        toStage: 'Contactado',
        actorId: 'user1',
      });

      expect(result.id).toBe('act1');
      expect(activityRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'STAGE_CHANGE' }),
      );
    });
  });
});
