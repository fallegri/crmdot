import { Module } from '@nestjs/common';
import { CampaignsController } from './interface/campaigns.controller';
import { CampaignsApplicationService } from './application/campaigns.application';
import { PrismaCampaignRepository } from './infrastructure/prisma-campaign.repository';
import { CAMPAIGN_REPOSITORY } from './domain/campaign.repository';

@Module({
  controllers: [CampaignsController],
  providers: [
    CampaignsApplicationService,
    { provide: CAMPAIGN_REPOSITORY, useClass: PrismaCampaignRepository },
  ],
  exports: [CampaignsApplicationService],
})
export class CampaignsModule {}
