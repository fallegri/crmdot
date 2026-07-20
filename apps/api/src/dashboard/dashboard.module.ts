import { Module } from '@nestjs/common';
import { DashboardController } from './interface/dashboard.controller';
import { DashboardApplicationService } from './application/dashboard.application';
import { PrismaDashboardRepository } from './infrastructure/prisma-dashboard.repository';
import { DASHBOARD_REPOSITORY } from './domain/dashboard.repository';

@Module({
  controllers: [DashboardController],
  providers: [
    DashboardApplicationService,
    { provide: DASHBOARD_REPOSITORY, useClass: PrismaDashboardRepository },
  ],
  exports: [DashboardApplicationService],
})
export class DashboardModule {}
