import { AdvisorProgram } from '@prisma/client';

export interface IAdvisorProgramRepository {
  findByProgramId(programId: string): Promise<AdvisorProgram[]>;
  findByAdvisorId(advisorId: string): Promise<AdvisorProgram[]>;
  getRoundRobinAdvisor(programId: string): Promise<{ advisorId: string } | null>;
  assign(data: { advisorId: string; programId: string }): Promise<AdvisorProgram>;
  unassign(id: string): Promise<void>;
}

export const ADVISOR_PROGRAM_REPOSITORY = 'ADVISOR_PROGRAM_REPOSITORY';
