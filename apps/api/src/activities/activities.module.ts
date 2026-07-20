import { Module } from '@nestjs/common';
import { ActivitiesController } from './interface/activities.controller';
import { ActivitiesApplicationService } from './application/activities.application';
import { PrismaActivityRepository } from './infrastructure/prisma-activity.repository';
import { ACTIVITY_REPOSITORY } from './domain/activity.repository';
import { OPPORTUNITY_REPOSITORY } from '../crm/domain/opportunity.repository';
import { PrismaOpportunityRepository } from '../crm/infrastructure/prisma-opportunity.repository';

@Module({
  controllers: [ActivitiesController],
  providers: [
    ActivitiesApplicationService,
    { provide: ACTIVITY_REPOSITORY, useClass: PrismaActivityRepository },
    { provide: OPPORTUNITY_REPOSITORY, useClass: PrismaOpportunityRepository },
  ],
  exports: [ActivitiesApplicationService],
})
export class ActivitiesModule {}
