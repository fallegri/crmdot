import { Test, TestingModule } from '@nestjs/testing';
import { DashboardApplicationService } from './dashboard.application';

describe('DashboardApplicationService', () => {
  let service: DashboardApplicationService;
  let repo: any;

  beforeEach(async () => {
    repo = {
      getPipelineSummary: jest.fn(),
      getConversionRates: jest.fn(),
      getSourceAnalytics: jest.fn(),
      getChannelAnalytics: jest.fn(),
      getForecast: jest.fn(),
      getActivitySummary: jest.fn(),
      getUserPerformance: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DashboardApplicationService,
        { provide: 'DASHBOARD_REPOSITORY', useValue: repo },
      ],
    }).compile();

    service = module.get<DashboardApplicationService>(DashboardApplicationService);
  });

  it('should return pipeline summary', async () => {
    repo.getPipelineSummary.mockResolvedValue([{ stage: 'Lead', count: 5, totalValue: 10000, probability: 0.1 }]);
    const result = await service.getPipelineSummary();
    expect(result).toHaveLength(1);
    expect(result[0].stage).toBe('Lead');
  });

  it('should return conversion rates', async () => {
    repo.getConversionRates.mockResolvedValue([{ fromStage: 'Lead', toStage: 'Qualified', count: 3 }]);
    const result = await service.getConversionRates();
    expect(result).toHaveLength(1);
  });

  it('should return source analytics', async () => {
    repo.getSourceAnalytics.mockResolvedValue([{ source: 'FACEBOOK', count: 10, enrolled: 2 }]);
    const result = await service.getSourceAnalytics();
    expect(result[0].count).toBe(10);
  });

  it('should return channel analytics', async () => {
    repo.getChannelAnalytics.mockResolvedValue([{ channel: 'Instagram', count: 5, enrolled: 1 }]);
    const result = await service.getChannelAnalytics();
    expect(result[0].channel).toBe('Instagram');
  });

  it('should return forecast', async () => {
    repo.getForecast.mockResolvedValue([{ stage: 'Lead', count: 5, totalValue: 10000, probability: 0.1, weightedValue: 1000 }]);
    const result = await service.getForecast();
    expect(result[0].weightedValue).toBe(1000);
  });

  it('should return activity summary', async () => {
    repo.getActivitySummary.mockResolvedValue([{ type: 'CALL', count: 20 }]);
    const result = await service.getActivitySummary();
    expect(result[0].type).toBe('CALL');
  });

  it('should return user performance', async () => {
    repo.getUserPerformance.mockResolvedValue([{ userId: 'u1', userName: 'John', opportunityCount: 5, enrollmentCount: 2, activityCount: 15 }]);
    const result = await service.getUserPerformance();
    expect(result[0].opportunityCount).toBe(5);
  });
});
