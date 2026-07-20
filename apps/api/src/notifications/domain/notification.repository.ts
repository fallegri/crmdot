export interface NotificationItem {
  id: string; userId: string; title: string; message: string | null;
  type: string; link: string | null; isRead: boolean; createdAt: Date;
}

export interface INotificationRepository {
  findForUser(userId: string, unreadOnly?: boolean, page?: number, limit?: number): Promise<{ data: NotificationItem[]; total: number; unreadCount: number }>;
  create(data: { userId: string; title: string; message?: string; type?: string; link?: string }): Promise<NotificationItem>;
  markAsRead(id: string, userId: string): Promise<NotificationItem>;
  markAllAsRead(userId: string): Promise<void>;
}

export const NOTIFICATION_REPOSITORY = 'NOTIFICATION_REPOSITORY';
