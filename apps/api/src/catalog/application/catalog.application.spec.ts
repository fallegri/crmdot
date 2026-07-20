import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { CatalogApplicationService } from './catalog.application';

describe('CatalogApplicationService', () => {
  let service: CatalogApplicationService;
  let facultyRepo: any;
  let programRepo: any;
  let cohortRepo: any;

  beforeEach(async () => {
    facultyRepo = {
      findById: jest.fn(),
      findByCode: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    };
    programRepo = {
      findById: jest.fn(),
      findByCode: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    };
    cohortRepo = {
      findById: jest.fn(),
      findByCode: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CatalogApplicationService,
        { provide: 'FACULTY_REPOSITORY', useValue: facultyRepo },
        { provide: 'PROGRAM_REPOSITORY', useValue: programRepo },
        { provide: 'COHORT_REPOSITORY', useValue: cohortRepo },
      ],
    }).compile();

    service = module.get<CatalogApplicationService>(CatalogApplicationService);
  });

  describe('createFaculty', () => {
    it('should create a faculty', async () => {
      facultyRepo.findByCode.mockResolvedValue(null);
      facultyRepo.create.mockResolvedValue({ id: 'f1', name: 'Engineering', code: 'ENG' });

      const result = await service.createFaculty({ name: 'Engineering', code: 'ENG' });
      expect(result.name).toBe('Engineering');
    });

    it('should throw if code exists', async () => {
      facultyRepo.findByCode.mockResolvedValue({ id: 'existing' });
      await expect(service.createFaculty({ name: 'Eng', code: 'ENG' })).rejects.toThrow(ConflictException);
    });
  });

  describe('getFaculty', () => {
    it('should return faculty', async () => {
      facultyRepo.findById.mockResolvedValue({ id: 'f1', name: 'Engineering' });
      const result = await service.getFaculty('f1');
      expect(result.name).toBe('Engineering');
    });

    it('should throw if not found', async () => {
      facultyRepo.findById.mockResolvedValue(null);
      await expect(service.getFaculty('bad')).rejects.toThrow(NotFoundException);
    });
  });

  describe('createProgram', () => {
    it('should create a program', async () => {
      facultyRepo.findById.mockResolvedValue({ id: 'f1' });
      programRepo.findByCode.mockResolvedValue(null);
      programRepo.create.mockResolvedValue({ id: 'p1', name: 'CS', code: 'CS101' });

      const result = await service.createProgram({
        facultyId: 'f1', name: 'CS', code: 'CS101', modality: 'ONLINE',
      });
      expect(result.name).toBe('CS');
    });

    it('should throw if faculty not found', async () => {
      facultyRepo.findById.mockResolvedValue(null);
      await expect(service.createProgram({
        facultyId: 'bad', name: 'CS', code: 'CS101', modality: 'ONLINE',
      })).rejects.toThrow(NotFoundException);
    });
  });
});
