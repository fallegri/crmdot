export interface PipelineSummary {
  stage: string;
  stageId: string;
  count: number;
  totalValue: number;
  probability: number;
}

export interface ConversionRate {
  fromStage: string;
  toStage: string;
  count: number;
}

export interface SourceAnalytics {
  source: string;
  count: number;
  enrolled: number;
}

export interface ChannelAnalytics {
  channel: string | null;
  count: number;
  enrolled: number;
}

export interface ForecastItem {
  stage: string;
  stageId: string;
  count: number;
  totalValue: number;
  probability: number;
  weightedValue: number;
}

export interface ActivitySummary {
  type: string;
  count: number;
}

export interface UserPerformance {
  userId: string;
  userName: string;
  opportunityCount: number;
  enrollmentCount: number;
  activityCount: number;
}

export interface IDashboardRepository {
  getPipelineSummary(): Promise<PipelineSummary[]>;
  getConversionRates(from?: string, to?: string): Promise<ConversionRate[]>;
  getSourceAnalytics(): Promise<SourceAnalytics[]>;
  getChannelAnalytics(): Promise<ChannelAnalytics[]>;
  getForecast(): Promise<ForecastItem[]>;
  getActivitySummary(startDate?: Date, endDate?: Date): Promise<ActivitySummary[]>;
  getUserPerformance(): Promise<UserPerformance[]>;
}

export const DASHBOARD_REPOSITORY = 'DASHBOARD_REPOSITORY';
