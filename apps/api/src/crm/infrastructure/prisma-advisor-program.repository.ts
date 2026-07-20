import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { IAdvisorProgramRepository } from '../domain/advisor-program.repository';

@Injectable()
export class PrismaAdvisorProgramRepository implements IAdvisorProgramRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByProgramId(programId: string) {
    return this.prisma.advisorProgram.findMany({
      where: { programId, isActive: true },
      include: { advisor: { select: { id: true, firstName: true, lastName: true, email: true } } },
    });
  }

  async findByAdvisorId(advisorId: string) {
    return this.prisma.advisorProgram.findMany({
      where: { advisorId, isActive: true },
      include: { program: true },
    });
  }

  async getRoundRobinAdvisor(programId: string): Promise<{ advisorId: string } | null> {
    const result = await this.prisma.$queryRawUnsafe<{ advisor_id: string }[]>(
      `SELECT ap.advisor_id
       FROM "AdvisorProgram" ap
       WHERE ap.program_id = $1 AND ap.is_active = true
       ORDER BY (
         SELECT COUNT(*) FROM "Opportunity" o
         WHERE o.owner_id = ap.advisor_id
           AND o.program_id = $1
           AND o.created_at >= NOW() - INTERVAL '30 days'
       ) ASC, ap.created_at ASC
       LIMIT 1
       FOR UPDATE OF ap SKIP LOCKED`,
      programId,
    );
    return result.length > 0 ? { advisorId: result[0].advisor_id } : null;
  }

  async assign(data: { advisorId: string; programId: string }) {
    return this.prisma.advisorProgram.create({ data });
  }

  async unassign(id: string) {
    await this.prisma.advisorProgram.update({ where: { id }, data: { isActive: false } });
  }
}
