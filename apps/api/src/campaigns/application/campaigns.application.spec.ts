import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { CampaignsApplicationService } from './campaigns.application';

describe('CampaignsApplicationService', () => {
  let service: CampaignsApplicationService;
  let campaignRepo: any;

  beforeEach(async () => {
    campaignRepo = {
      findById: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      softDelete: jest.fn(),
      getMetrics: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CampaignsApplicationService,
        { provide: 'CAMPAIGN_REPOSITORY', useValue: campaignRepo },
      ],
    }).compile();

    service = module.get<CampaignsApplicationService>(CampaignsApplicationService);
  });

  describe('create', () => {
    it('should create a campaign', async () => {
      campaignRepo.create.mockResolvedValue({ id: 'c1', name: 'Summer Campaign' });
      const result = await service.create({ name: 'Summer Campaign', channel: 'Social', cost: 1000 });
      expect(result.name).toBe('Summer Campaign');
    });
  });

  describe('update', () => {
    it('should update existing campaign', async () => {
      campaignRepo.findById.mockResolvedValue({ id: 'c1' });
      campaignRepo.update.mockResolvedValue({ id: 'c1', name: 'Updated Campaign' });
      const result = await service.update('c1', { name: 'Updated Campaign' });
      expect(result.name).toBe('Updated Campaign');
    });

    it('should throw if not found', async () => {
      campaignRepo.findById.mockResolvedValue(null);
      await expect(service.update('bad', { name: 'x' })).rejects.toThrow(NotFoundException);
    });
  });

  describe('delete', () => {
    it('should soft delete', async () => {
      campaignRepo.findById.mockResolvedValue({ id: 'c1' });
      await service.delete('c1');
      expect(campaignRepo.softDelete).toHaveBeenCalledWith('c1');
    });

    it('should throw if not found', async () => {
      campaignRepo.findById.mockResolvedValue(null);
      await expect(service.delete('bad')).rejects.toThrow(NotFoundException);
    });
  });

  describe('get', () => {
    it('should return campaign', async () => {
      campaignRepo.findById.mockResolvedValue({ id: 'c1', name: 'Test' });
      const result = await service.get('c1');
      expect(result.name).toBe('Test');
    });
  });

  describe('getMetrics', () => {
    it('should return cost-per-lead metrics', async () => {
      campaignRepo.findById.mockResolvedValue({ id: 'c1' });
      campaignRepo.getMetrics.mockResolvedValue({ totalLeads: 10, totalEnrollments: 3, costPerLead: 50, costPerEnrollment: 166.67 });
      const result = await service.getMetrics('c1');
      expect(result.costPerLead).toBe(50);
      expect(result.costPerEnrollment).toBe(166.67);
    });

    it('should throw if campaign not found', async () => {
      campaignRepo.findById.mockResolvedValue(null);
      await expect(service.getMetrics('bad')).rejects.toThrow(NotFoundException);
    });
  });
});
