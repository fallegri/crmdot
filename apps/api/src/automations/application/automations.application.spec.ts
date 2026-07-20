import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { AutomationsApplicationService } from './automations.application';

describe('AutomationsApplicationService', () => {
  let service: AutomationsApplicationService;
  let ruleRepo: any;

  beforeEach(async () => {
    ruleRepo = {
      findById: jest.fn(),
      findMany: jest.fn(),
      findByTrigger: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AutomationsApplicationService,
        { provide: 'AUTOMATION_RULE_REPOSITORY', useValue: ruleRepo },
      ],
    }).compile();

    service = module.get<AutomationsApplicationService>(AutomationsApplicationService);
  });

  describe('createRule', () => {
    it('should create an automation rule', async () => {
      ruleRepo.create.mockResolvedValue({ id: 'r1', name: 'Follow-up', trigger: 'FOLLOW_UP' });
      const result = await service.createRule({
        name: 'Follow-up', trigger: 'FOLLOW_UP', config: { maxDays: 3 },
      });
      expect(result.name).toBe('Follow-up');
    });
  });

  describe('updateRule', () => {
    it('should update existing rule', async () => {
      ruleRepo.findById.mockResolvedValue({ id: 'r1' });
      ruleRepo.update.mockResolvedValue({ id: 'r1', name: 'Updated' });
      const result = await service.updateRule('r1', { name: 'Updated' });
      expect(result.name).toBe('Updated');
    });

    it('should throw if rule not found', async () => {
      ruleRepo.findById.mockResolvedValue(null);
      await expect(service.updateRule('bad', { name: 'x' })).rejects.toThrow(NotFoundException);
    });
  });

  describe('deleteRule', () => {
    it('should delete rule', async () => {
      ruleRepo.findById.mockResolvedValue({ id: 'r1' });
      await service.deleteRule('r1');
      expect(ruleRepo.delete).toHaveBeenCalledWith('r1');
    });
  });
});
