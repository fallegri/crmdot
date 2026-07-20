import { Injectable, Inject, NotFoundException, ForbiddenException } from '@nestjs/common';
import { INotificationRepository, NOTIFICATION_REPOSITORY } from '../domain/notification.repository';

@Injectable()
export class NotificationsApplicationService {
  constructor(
    @Inject(NOTIFICATION_REPOSITORY)
    private readonly repo: INotificationRepository,
  ) {}

  async listForUser(userId: string, unreadOnly?: boolean, page?: number, limit?: number) {
    return this.repo.findForUser(userId, unreadOnly, page, limit);
  }

  async markAsRead(id: string, userId: string) {
    const notif = await this.repo.markAsRead(id, userId);
    if (!notif) throw new NotFoundException('Notification not found');
    if (notif.userId !== userId) throw new ForbiddenException('Not your notification');
    return notif;
  }

  async markAllAsRead(userId: string) {
    await this.repo.markAllAsRead(userId);
  }
}
