import { Test, TestingModule } from '@nestjs/testing';
import { NotificationsApplicationService } from './notifications.application';

describe('NotificationsApplicationService', () => {
  let service: NotificationsApplicationService;
  let repo: any;

  beforeEach(async () => {
    repo = {
      findForUser: jest.fn(),
      create: jest.fn(),
      markAsRead: jest.fn(),
      markAllAsRead: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NotificationsApplicationService,
        { provide: 'NOTIFICATION_REPOSITORY', useValue: repo },
      ],
    }).compile();

    service = module.get<NotificationsApplicationService>(NotificationsApplicationService);
  });

  it('should list user notifications', async () => {
    repo.findForUser.mockResolvedValue({ data: [{ id: 'n1', title: 'Hello' }], total: 1, unreadCount: 0 });
    const result = await service.listForUser('u1');
    expect(result.data).toHaveLength(1);
  });

  it('should mark all as read', async () => {
    repo.markAllAsRead.mockResolvedValue(undefined);
    await expect(service.markAllAsRead('u1')).resolves.toBeUndefined();
  });
});
