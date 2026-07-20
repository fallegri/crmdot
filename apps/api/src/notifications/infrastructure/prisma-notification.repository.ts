import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { INotificationRepository, NotificationItem } from '../domain/notification.repository';

@Injectable()
export class PrismaNotificationRepository implements INotificationRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findForUser(
    userId: string, unreadOnly?: boolean, page = 1, limit = 50,
  ): Promise<{ data: NotificationItem[]; total: number; unreadCount: number }> {
    const where: any = { userId };
    if (unreadOnly) where.isRead = false;

    const [data, total, unreadCount] = await Promise.all([
      this.prisma.notification.findMany({
        where, skip: (page - 1) * limit, take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.notification.count({ where: { userId } }),
      this.prisma.notification.count({ where: { userId, isRead: false } }),
    ]);
    return { data, total, unreadCount };
  }

  async create(data: { userId: string; title: string; message?: string; type?: string; link?: string }): Promise<NotificationItem> {
    return this.prisma.notification.create({ data });
  }

  async markAsRead(id: string, userId: string): Promise<NotificationItem> {
    return this.prisma.notification.update({
      where: { id },
      data: { isRead: true },
    });
  }

  async markAllAsRead(userId: string): Promise<void> {
    await this.prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });
  }
}
