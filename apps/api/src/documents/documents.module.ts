import { Module } from '@nestjs/common';
import { DocumentsController } from './interface/documents.controller';
import { DocumentsApplicationService } from './application/documents.application';
import { PrismaDocumentRepository } from './infrastructure/prisma-document.repository';
import { DOCUMENT_REPOSITORY } from './domain/document.repository';

@Module({
  controllers: [DocumentsController],
  providers: [
    DocumentsApplicationService,
    { provide: DOCUMENT_REPOSITORY, useClass: PrismaDocumentRepository },
  ],
  exports: [DocumentsApplicationService],
})
export class DocumentsModule {}
