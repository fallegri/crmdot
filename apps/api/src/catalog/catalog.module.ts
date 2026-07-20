import { Module } from '@nestjs/common';
import { CatalogController } from './interface/catalog.controller';
import { CatalogApplicationService } from './application/catalog.application';
import { PrismaFacultyRepository } from './infrastructure/prisma-faculty.repository';
import { PrismaProgramRepository } from './infrastructure/prisma-program.repository';
import { PrismaCohortRepository } from './infrastructure/prisma-cohort.repository';
import { FACULTY_REPOSITORY } from './domain/faculty.repository';
import { PROGRAM_REPOSITORY } from './domain/program.repository';
import { COHORT_REPOSITORY } from './domain/cohort.repository';

@Module({
  controllers: [CatalogController],
  providers: [
    CatalogApplicationService,
    { provide: FACULTY_REPOSITORY, useClass: PrismaFacultyRepository },
    { provide: PROGRAM_REPOSITORY, useClass: PrismaProgramRepository },
    { provide: COHORT_REPOSITORY, useClass: PrismaCohortRepository },
  ],
  exports: [CatalogApplicationService],
})
export class CatalogModule {}
