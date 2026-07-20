import { Module } from '@nestjs/common';
import { NotificationsController } from './interface/notifications.controller';
import { NotificationsApplicationService } from './application/notifications.application';
import { PrismaNotificationRepository } from './infrastructure/prisma-notification.repository';
import { NOTIFICATION_REPOSITORY } from './domain/notification.repository';

@Module({
  controllers: [NotificationsController],
  providers: [
    NotificationsApplicationService,
    { provide: NOTIFICATION_REPOSITORY, useClass: PrismaNotificationRepository },
  ],
  exports: [NotificationsApplicationService],
})
export class NotificationsModule {}
