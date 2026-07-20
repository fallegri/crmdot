import { Module } from '@nestjs/common';
import { CrmController } from './interface/crm.controller';
import { CrmApplicationService } from './application/crm.application';
import { PrismaContactRepository } from './infrastructure/prisma-contact.repository';
import { PrismaOpportunityRepository } from './infrastructure/prisma-opportunity.repository';
import { PrismaPipelineStageRepository } from './infrastructure/prisma-pipeline-stage.repository';
import { PrismaAdvisorProgramRepository } from './infrastructure/prisma-advisor-program.repository';
import { PrismaDuplicateFlagRepository } from './infrastructure/prisma-duplicate-flag.repository';
import { PrismaActivityRepository } from '../activities/infrastructure/prisma-activity.repository';
import { CONTACT_REPOSITORY } from './domain/contact.repository';
import { OPPORTUNITY_REPOSITORY } from './domain/opportunity.repository';
import { PIPELINE_STAGE_REPOSITORY } from './domain/pipeline-stage.repository';
import { ADVISOR_PROGRAM_REPOSITORY } from './domain/advisor-program.repository';
import { DUPLICATE_FLAG_REPOSITORY } from './domain/duplicate-flag.repository';
import { ACTIVITY_REPOSITORY } from '../activities/domain/activity.repository';

@Module({
  controllers: [CrmController],
  providers: [
    CrmApplicationService,
    { provide: CONTACT_REPOSITORY, useClass: PrismaContactRepository },
    { provide: OPPORTUNITY_REPOSITORY, useClass: PrismaOpportunityRepository },
    { provide: PIPELINE_STAGE_REPOSITORY, useClass: PrismaPipelineStageRepository },
    { provide: ADVISOR_PROGRAM_REPOSITORY, useClass: PrismaAdvisorProgramRepository },
    { provide: DUPLICATE_FLAG_REPOSITORY, useClass: PrismaDuplicateFlagRepository },
    { provide: ACTIVITY_REPOSITORY, useClass: PrismaActivityRepository },
  ],
  exports: [CrmApplicationService],
})
export class CrmModule {}
