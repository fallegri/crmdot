import {
  Controller, Get, Post, Delete, Body, Param, UseGuards, Req,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { DocumentsApplicationService } from '../application/documents.application';
import { JwtAuthGuard } from '../../identity/interface/guards/jwt-auth.guard';
import { RequirePermission } from '../../identity/interface/decorators/require-permission.decorator';
import { PermissionsGuard } from '../../identity/interface/guards/permissions.guard';
import { CreateDocumentDto } from './dto/document.dto';
import { Request } from 'express';

@ApiTags('Documents')
@Controller('documents')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@ApiBearerAuth()
export class DocumentsController {
  constructor(private readonly documents: DocumentsApplicationService) {}

  @Post()
  @RequirePermission('documents', 'create')
  @ApiOperation({ summary: 'Upload document reference' })
  create(@Body() dto: CreateDocumentDto, @Req() req: Request) {
    const userId = (req as any).user?.sub;
    return this.documents.create({ ...dto, uploadedBy: userId });
  }

  @Get('opportunity/:opportunityId')
  @RequirePermission('documents', 'read')
  @ApiOperation({ summary: 'List documents by opportunity' })
  listByOpportunity(@Param('opportunityId') opportunityId: string) {
    return this.documents.listByOpportunity(opportunityId);
  }

  @Delete(':id')
  @RequirePermission('documents', 'delete')
  @ApiOperation({ summary: 'Delete document' })
  delete(@Param('id') id: string) {
    return this.documents.delete(id);
  }
}
