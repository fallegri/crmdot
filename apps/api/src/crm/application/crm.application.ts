import { Injectable, Inject, ConflictException, NotFoundException } from '@nestjs/common';
import { IContactRepository, CONTACT_REPOSITORY } from '../domain/contact.repository';
import { IOpportunityRepository, OPPORTUNITY_REPOSITORY } from '../domain/opportunity.repository';
import { IPipelineStageRepository, PIPELINE_STAGE_REPOSITORY } from '../domain/pipeline-stage.repository';
import { IAdvisorProgramRepository, ADVISOR_PROGRAM_REPOSITORY } from '../domain/advisor-program.repository';
import { IDuplicateFlagRepository, DUPLICATE_FLAG_REPOSITORY } from '../domain/duplicate-flag.repository';
import { IActivityRepository, ACTIVITY_REPOSITORY } from '../../activities/domain/activity.repository';

@Injectable()
export class CrmApplicationService {
  constructor(
    @Inject(CONTACT_REPOSITORY) private readonly contactRepo: IContactRepository,
    @Inject(OPPORTUNITY_REPOSITORY) private readonly oppRepo: IOpportunityRepository,
    @Inject(PIPELINE_STAGE_REPOSITORY) private readonly stageRepo: IPipelineStageRepository,
    @Inject(ADVISOR_PROGRAM_REPOSITORY) private readonly advisorProgramRepo: IAdvisorProgramRepository,
    @Inject(DUPLICATE_FLAG_REPOSITORY) private readonly dupFlagRepo: IDuplicateFlagRepository,
    @Inject(ACTIVITY_REPOSITORY) private readonly activityRepo: IActivityRepository,
  ) {}

  async findOrCreateContact(data: {
    firstName: string; lastName: string; identityDocument?: string;
    email?: string; phone?: string; alternativePhone?: string;
    city?: string; province?: string; country?: string;
    birthDate?: Date; gender?: string; notes?: string;
  }): Promise<{ contact: any; isNew: boolean; duplicateFlags?: any[] }> {
    const duplicates: { field: string; contact: any }[] = [];

    if (data.identityDocument) {
      const existing = await this.contactRepo.findByIdentityDocument(data.identityDocument);
      if (existing) return { contact: existing, isNew: false };
    }

    if (data.email) {
      const existing = await this.contactRepo.findByEmail(data.email);
      if (existing) return { contact: existing, isNew: false };
    }

    if (data.phone) {
      const contacts = await this.contactRepo.findMany({ search: data.phone, limit: 5 });
      for (const c of contacts.data) {
        if (c.phone === data.phone || c.alternativePhone === data.phone) {
          duplicates.push({ field: 'phone', contact: c });
        }
      }
    }

    const contact = await this.contactRepo.create(data);
    const dupFlags: any[] = [];

    for (const dup of duplicates) {
      const flag = await this.dupFlagRepo.create({
        contactId: contact.id,
        potentialDuplicateId: dup.contact.id,
        reason: `Possible duplicate by ${dup.field}`,
      });
      dupFlags.push(flag);
    }

    return { contact, isNew: true, duplicateFlags: dupFlags.length > 0 ? dupFlags : undefined };
  }

  async createOpportunity(data: {
    contactId: string; programId: string; cohortId?: string;
    source?: string; campaignId?: string; channel?: string; notes?: string;
  }, actorId?: string) {
    const contact = await this.contactRepo.findById(data.contactId);
    if (!contact) throw new NotFoundException('Contact not found');

    const stages = await this.stageRepo.findMany(true);
    const firstStage = stages.find((s) => s.displayOrder === 0) || stages[0];
    if (!firstStage) throw new NotFoundException('No active pipeline stages');

    let ownerId: string | undefined;
    const assignment = await this.advisorProgramRepo.getRoundRobinAdvisor(data.programId);
    if (assignment) ownerId = assignment.advisorId;

    return this.oppRepo.create({
      ...data,
      pipelineStageId: firstStage.id,
      ownerId,
    });
  }

  async transitionStage(opportunityId: string, toStageId: string, actorId?: string, note?: string) {
    const opp = await this.oppRepo.findById(opportunityId);
    if (!opp) throw new NotFoundException('Opportunity not found');

    const toStage = await this.stageRepo.findById(toStageId);
    if (!toStage || !toStage.isActive) throw new NotFoundException('Target stage not found or inactive');

    const fromStageId = opp.pipelineStageId;
    const fromStage = fromStageId ? await this.stageRepo.findById(fromStageId) : null;

    await this.oppRepo.update(opportunityId, { pipelineStageId: toStageId });

    await this.activityRepo.create({
      opportunityId,
      type: 'STAGE_CHANGE',
      description: `Stage changed from "${fromStage?.name || 'None'}" to "${toStage.name}"`,
      note,
      actorId,
      metadata: { fromStage: fromStage?.name, toStage: toStage.name },
    });

    return { fromStageId, toStageId, actorId, note, createdAt: new Date() };
  }

  async enrollOpportunity(opportunityId: string, actorId: string, note?: string) {
    const opp = await this.oppRepo.findById(opportunityId);
    if (!opp) throw new NotFoundException('Opportunity not found');
    if (opp.isEnrolled) throw new ConflictException('Already enrolled');

    await this.oppRepo.update(opportunityId, {
      isEnrolled: true,
      enrolledAt: new Date(),
      enrolledBy: actorId,
      enrollmentNote: note,
    });
  }

  async reassignOpportunity(opportunityId: string, newOwnerId: string) {
    const opp = await this.oppRepo.findById(opportunityId);
    if (!opp) throw new NotFoundException('Opportunity not found');
    return this.oppRepo.update(opportunityId, { ownerId: newOwnerId });
  }

  async getOpportunities(params: {
    contactId?: string; programId?: string; ownerId?: string;
    pipelineStageId?: string; source?: string; search?: string;
    page?: number; limit?: number;
  }) {
    return this.oppRepo.findMany(params);
  }

  async getOpportunity(id: string) {
    const opp = await this.oppRepo.findById(id);
    if (!opp) throw new NotFoundException('Opportunity not found');
    return opp;
  }

  async getPipelineStages() {
    return this.stageRepo.findMany();
  }

  async updatePipelineStage(id: string, data: { name?: string; displayOrder?: number; isActive?: boolean; color?: string }) {
    const stage = await this.stageRepo.findById(id);
    if (!stage) throw new NotFoundException('Pipeline stage not found');
    if (stage.isTerminal && data.isActive === false) {
      throw new ConflictException('Cannot deactivate a terminal stage');
    }
    if (stage.isTerminal && data.name) {
      throw new ConflictException('Cannot rename a terminal stage');
    }
    return this.stageRepo.update(id, data);
  }

  async seedDefaultPipelineStages() {
    const existing = await this.stageRepo.findMany();
    if (existing.length > 0) return existing;

    const defaultStages = [
      { name: 'Nuevo', displayOrder: 0, color: '#3B82F6' },
      { name: 'Contactado', displayOrder: 1, color: '#8B5CF6' },
      { name: 'En Seguimiento', displayOrder: 2, color: '#F59E0B' },
      { name: 'Entrevista Agendada', displayOrder: 3, color: '#10B981' },
      { name: 'Documentación', displayOrder: 4, color: '#06B6D4' },
      { name: 'En Evaluación', displayOrder: 5, color: '#EC4899' },
      { name: 'Oferta Enviada', displayOrder: 6, color: '#6366F1' },
      { name: 'Negociación', displayOrder: 7, color: '#F97316' },
      { name: 'Inscrito', displayOrder: 8, isTerminal: true, color: '#22C55E' },
      { name: 'No Interesado', displayOrder: 9, isTerminal: true, color: '#EF4444' },
      { name: 'Perdido', displayOrder: 10, isTerminal: true, color: '#6B7280' },
    ];

    for (const stage of defaultStages) {
      await this.stageRepo.create(stage);
    }
    return this.stageRepo.findMany();
  }

  async getAdvisorPrograms(programId: string) {
    return this.advisorProgramRepo.findByProgramId(programId);
  }

  async assignAdvisorToProgram(advisorId: string, programId: string) {
    return this.advisorProgramRepo.assign({ advisorId, programId });
  }
}
