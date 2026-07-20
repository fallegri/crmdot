import { Injectable, Inject } from '@nestjs/common';
import { IDashboardRepository, DASHBOARD_REPOSITORY } from '../domain/dashboard.repository';

@Injectable()
export class DashboardApplicationService {
  constructor(
    @Inject(DASHBOARD_REPOSITORY)
    private readonly repo: IDashboardRepository,
  ) {}

  getPipelineSummary() {
    return this.repo.getPipelineSummary();
  }

  getConversionRates(from?: string, to?: string) {
    return this.repo.getConversionRates(from, to);
  }

  getSourceAnalytics() {
    return this.repo.getSourceAnalytics();
  }

  getChannelAnalytics() {
    return this.repo.getChannelAnalytics();
  }

  getForecast() {
    return this.repo.getForecast();
  }

  getActivitySummary(startDate?: string, endDate?: string) {
    return this.repo.getActivitySummary(
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined,
    );
  }

  getUserPerformance() {
    return this.repo.getUserPerformance();
  }
}
