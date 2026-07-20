import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { AgendaApplicationService } from './agenda.application';

describe('AgendaApplicationService', () => {
  let service: AgendaApplicationService;
  let calendarRepo: any;
  let reminderRepo: any;

  beforeEach(async () => {
    calendarRepo = {
      findById: jest.fn(),
      findByOwnerId: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      softDelete: jest.fn(),
    };
    reminderRepo = {
      findById: jest.fn(),
      findByOwnerId: jest.fn(),
      findPending: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      markAsSent: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AgendaApplicationService,
        { provide: 'CALENDAR_REPOSITORY', useValue: calendarRepo },
        { provide: 'REMINDER_REPOSITORY', useValue: reminderRepo },
      ],
    }).compile();

    service = module.get<AgendaApplicationService>(AgendaApplicationService);
  });

  describe('createEvent', () => {
    it('should create a calendar event', async () => {
      calendarRepo.create.mockResolvedValue({ id: 'evt1', title: 'Meeting' });

      const result = await service.createEvent({
        ownerId: 'u1', title: 'Meeting', startDate: new Date(),
      });
      expect(result.title).toBe('Meeting');
    });
  });

  describe('updateEvent', () => {
    it('should update existing event', async () => {
      calendarRepo.findById.mockResolvedValue({ id: 'evt1' });
      calendarRepo.update.mockResolvedValue({ id: 'evt1', title: 'Updated' });

      const result = await service.updateEvent('evt1', { title: 'Updated' });
      expect(result.title).toBe('Updated');
    });

    it('should throw if not found', async () => {
      calendarRepo.findById.mockResolvedValue(null);
      await expect(service.updateEvent('bad', { title: 'x' })).rejects.toThrow(NotFoundException);
    });
  });

  describe('deleteEvent', () => {
    it('should soft delete event', async () => {
      calendarRepo.findById.mockResolvedValue({ id: 'evt1' });
      await service.deleteEvent('evt1');
      expect(calendarRepo.softDelete).toHaveBeenCalledWith('evt1');
    });
  });

  describe('createReminder', () => {
    it('should create reminder', async () => {
      reminderRepo.create.mockResolvedValue({ id: 'rem1', title: 'Follow up' });
      const result = await service.createReminder({
        ownerId: 'u1', title: 'Follow up', remindAt: new Date(),
      });
      expect(result.title).toBe('Follow up');
    });
  });
});
