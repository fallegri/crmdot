const { PrismaClient } = require('@prisma/client');
const bcryptjs = require('bcryptjs');

const prisma = new PrismaClient();

const MODULES = [
  'identity', 'catalog', 'contacts', 'opportunities',
  'activities', 'agenda', 'automations', 'campaigns',
  'reporting', 'documents', 'notifications', 'audit', 'dashboard',
];

const ACTIONS = ['create', 'read', 'update', 'delete', 'manage'];

const ROLE_PERMISSIONS: Record<string, string[]> = {
  ADMIN: MODULES.flatMap((m) => ACTIONS.map((a) => `${m}:${a}`)),
  DIRECTOR: MODULES.filter((m) => m !== 'audit').flatMap((m) => ['read', 'manage'].map((a) => `${m}:${a}`)),
  SUPERVISOR: MODULES.filter((m) => m !== 'audit').flatMap((m) =>
    ['create', 'read', 'update'].map((a) => `${m}:${a}`),
  ),
  ADVISOR: ['contacts', 'opportunities', 'activities', 'agenda', 'documents', 'campaigns'].flatMap(
    (m) => ['create', 'read', 'update'].map((a) => `${m}:${a}`),
  ),
};

function randomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

async function main() {
  const adminPassword = await bcryptjs.hash('admin123', 10);
  const password = await bcryptjs.hash('password123', 10);

  // ─── Permissions ───────────────────────────────────
  const permissionRecords: Record<string, string> = {};
  for (const module of MODULES) {
    for (const action of ACTIONS) {
      const key = `${module}:${action}`;
      const existing = await prisma.permission.upsert({
        where: { id: `${module}_${action}` },
        update: {},
        create: { id: `${module}_${action}`, module, action, description: `Can ${action} ${module}` },
      });
      permissionRecords[key] = existing.id;
    }
  }

  // ─── Roles ─────────────────────────────────────────
  for (const roleName of Object.keys(ROLE_PERMISSIONS)) {
    const role = await prisma.role.upsert({
      where: { name: roleName },
      update: {},
      create: { name: roleName, description: `${roleName} role` },
    });

    const permissions = ROLE_PERMISSIONS[roleName];
    for (const permKey of permissions) {
      const permId = permissionRecords[permKey];
      if (permId) {
        await prisma.rolePermission.upsert({
          where: { roleId_permissionId: { roleId: role.id, permissionId: permId } },
          update: {},
          create: { roleId: role.id, permissionId: permId },
        }).catch(() => {});
      }
    }
  }

  // ─── Users ─────────────────────────────────────────
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@udicrm.com' },
    update: {},
    create: { email: 'admin@udicrm.com', passwordHash: adminPassword, firstName: 'Admin', lastName: 'User', role: 'ADMIN', isActive: true },
  });

  await prisma.user.upsert({
    where: { email: 'director@udicrm.com' },
    update: {},
    create: { email: 'director@udicrm.com', passwordHash: password, firstName: 'Carlos', lastName: 'Director', role: 'DIRECTOR', isActive: true },
  });

  await prisma.user.upsert({
    where: { email: 'supervisor@udicrm.com' },
    update: {},
    create: { email: 'supervisor@udicrm.com', passwordHash: password, firstName: 'María', lastName: 'Supervisor', role: 'SUPERVISOR', isActive: true },
  });

  const advisor1 = await prisma.user.upsert({
    where: { email: 'asesor1@udicrm.com' },
    update: {},
    create: { email: 'asesor1@udicrm.com', passwordHash: password, firstName: 'Laura', lastName: 'González', role: 'ADVISOR', isActive: true },
  });

  const advisor2 = await prisma.user.upsert({
    where: { email: 'asesor2@udicrm.com' },
    update: {},
    create: { email: 'asesor2@udicrm.com', passwordHash: password, firstName: 'Pedro', lastName: 'Ramírez', role: 'ADVISOR', isActive: true },
  });

  // ─── Faculty & Programs ────────────────────────────
  const faculties = await Promise.all([
    prisma.faculty.upsert({ where: { code: 'FAC_ING' }, update: {}, create: { name: 'Facultad de Ingeniería', code: 'FAC_ING' } }),
    prisma.faculty.upsert({ where: { code: 'FAC_SAL' }, update: {}, create: { name: 'Facultad de Ciencias de la Salud', code: 'FAC_SAL' } }),
    prisma.faculty.upsert({ where: { code: 'FAC_EMP' }, update: {}, create: { name: 'Facultad de Ciencias Empresariales', code: 'FAC_EMP' } }),
  ]);

  const programDefs = [
    { facultyCode: 'FAC_ING', name: 'Ingeniería en Sistemas', code: 'ING_SIS', modality: 'PRESENTIAL' as const, duration: '5 años', price: 150000 },
    { facultyCode: 'FAC_ING', name: 'Ingeniería en Software', code: 'ING_SOF', modality: 'ONLINE' as const, duration: '4 años', price: 120000 },
    { facultyCode: 'FAC_SAL', name: 'Medicina', code: 'MED_01', modality: 'PRESENTIAL' as const, duration: '6 años', price: 200000 },
    { facultyCode: 'FAC_SAL', name: 'Enfermería', code: 'ENF_01', modality: 'PRESENTIAL' as const, duration: '4 años', price: 100000 },
    { facultyCode: 'FAC_EMP', name: 'Administración de Empresas', code: 'ADM_01', modality: 'HYBRID' as const, duration: '4 años', price: 90000 },
    { facultyCode: 'FAC_EMP', name: 'Contaduría Pública', code: 'CON_01', modality: 'ONLINE' as const, duration: '4 años', price: 80000 },
  ];

  const programs: any[] = [];
  for (const p of programDefs) {
    const faculty = faculties.find((f) => f.code === p.facultyCode);
    if (faculty) {
      const prog = await prisma.program.upsert({
        where: { code: p.code },
        update: {},
        create: { facultyId: faculty.id, name: p.name, code: p.code, modality: p.modality, duration: p.duration, price: p.price, hasScholarship: true },
      });
      programs.push(prog);
    }
  }

  // ─── Pipeline Stages ──────────────────────────────
  const stageDefs = [
    { name: 'Nuevo Lead', displayOrder: 1, probability: 0.05, color: '#6366f1' },
    { name: 'Contactado', displayOrder: 2, probability: 0.1, color: '#8b5cf6' },
    { name: 'Calificado', displayOrder: 3, probability: 0.25, color: '#a855f7' },
    { name: 'En Negociación', displayOrder: 4, probability: 0.5, color: '#ec4899' },
    { name: 'Propuesta Enviada', displayOrder: 5, probability: 0.7, color: '#f97316' },
    { name: 'Cierre Ganado', displayOrder: 6, probability: 1, color: '#22c55e', isTerminal: true },
    { name: 'Cierre Perdido', displayOrder: 7, probability: 0, color: '#ef4444', isTerminal: true },
  ];

  const stages: any[] = [];
  for (const s of stageDefs) {
    const stage = await prisma.pipelineStage.upsert({
      where: { name: s.name },
      update: {},
      create: { name: s.name, displayOrder: s.displayOrder, probability: s.probability, color: s.color, isTerminal: s.isTerminal || false },
    });
    stages.push(stage);
  }

  // ─── Contacts ──────────────────────────────────────
  const contactNames = [
    { firstName: 'Juan', lastName: 'Pérez', doc: 'DNI12345678', email: 'juan@example.com', phone: '+54111234567' },
    { firstName: 'Ana', lastName: 'Martínez', doc: 'DNI23456789', email: 'ana@example.com', phone: '+54112345678' },
    { firstName: 'Luis', lastName: 'García', doc: 'DNI34567890', email: 'luis@example.com', phone: '+54113456789' },
    { firstName: 'Sofía', lastName: 'López', doc: 'DNI45678901', email: 'sofia@example.com', phone: '+54114567890' },
    { firstName: 'Diego', lastName: 'Fernández', doc: 'DNI56789012', email: 'diego@example.com', phone: '+54115678901' },
    { firstName: 'Valentina', lastName: 'Rodríguez', doc: 'DNI67890123', email: 'valentina@example.com', phone: '+54116789012' },
    { firstName: 'Martín', lastName: 'Díaz', doc: 'DNI78901234', email: 'martin@example.com', phone: '+54117890123' },
    { firstName: 'Camila', lastName: 'Torres', doc: 'DNI89012345', email: 'camila@example.com', phone: '+54118901234' },
    { firstName: 'Federico', lastName: 'Moreno', doc: 'DNI90123456', email: 'federico@example.com', phone: '+54119012345' },
    { firstName: 'Florencia', lastName: 'Álvarez', doc: 'DNI01234567', email: 'florencia@example.com', phone: '+54110123456' },
  ];

  const contacts: any[] = [];
  for (const c of contactNames) {
    const contact = await prisma.contact.upsert({
      where: { identityDocument: c.doc },
      update: {},
      create: { firstName: c.firstName, lastName: c.lastName, identityDocument: c.doc, email: c.email, phone: c.phone },
    });
    contacts.push(contact);
  }

  // ─── Campaigns ─────────────────────────────────────
  const campaignDefs = [
    { name: 'Campaña Verano 2026', channel: 'Facebook Ads', source: 'SOCIAL_MEDIA', cost: 50000, startDate: new Date('2026-01-01'), endDate: new Date('2026-03-31') },
    { name: 'Campaña Google Ads', channel: 'Google Search', source: 'WEBSITE', cost: 75000, startDate: new Date('2026-02-01'), endDate: new Date('2026-06-30') },
    { name: 'Open Day Virtual', channel: 'Instagram', source: 'CAMPAIGN', cost: 10000, startDate: new Date('2026-03-15'), endDate: new Date('2026-03-16') },
  ];

  const campaigns: any[] = [];
  for (const c of campaignDefs) {
    const campaign = await prisma.campaign.create({ data: c });
    campaigns.push(campaign);
  }

  // ─── Opportunities ─────────────────────────────────
  const sources = ['SOCIAL_MEDIA', 'WEBSITE', 'MANUAL', 'CAMPAIGN', 'REFERRAL'] as const;
  const opportunities: any[] = [];

  for (let i = 0; i < 20; i++) {
    const contact = contacts[i % contacts.length];
    const program = programs[i % programs.length];
    const stage = stages[Math.min(i % 7, 6)];
    const advisor = i % 2 === 0 ? advisor1 : advisor2;
    const source = sources[i % sources.length];
    const campaign = i < 10 ? campaigns[i % campaigns.length] : undefined;

    const opp = await prisma.opportunity.create({
      data: {
        contactId: contact.id,
        programId: program.id,
        pipelineStageId: stage.id,
        ownerId: advisor.id,
        source,
        campaignId: campaign?.id,
        channel: campaign?.channel || undefined,
        notes: `Lead generado a través de ${source}`,
        isEnrolled: i < 5,
        enrolledAt: i < 5 ? randomDate(new Date('2026-01-01'), new Date('2026-06-01')) : undefined,
        enrolledBy: i < 5 ? adminUser.id : undefined,
        enrollmentNote: i < 5 ? 'Estudiante matriculado exitosamente' : undefined,
      },
    });
    opportunities.push(opp);
  }

  // ─── Stage Transitions ─────────────────────────────
  for (let i = 0; i < 10; i++) {
    const opp = opportunities[i];
    const fromStage = stages[Math.max(0, i % 5)];
    const toStage = stages[Math.min(i % 5 + 1, 4)];

    await prisma.stageTransition.create({
      data: {
        opportunityId: opp.id,
        fromStageId: fromStage.id,
        toStageId: toStage.id,
        actorId: adminUser.id,
        note: `Transición de ${fromStage.name} a ${toStage.name}`,
        createdAt: randomDate(new Date('2026-01-01'), new Date('2026-06-01')),
      },
    });
  }

  // ─── Activity Events ──────────────────────────────
  const activityTypes = ['CALL', 'EMAIL', 'WHATSAPP', 'MEETING', 'NOTE'];
  for (let i = 0; i < 15; i++) {
    const opp = opportunities[i % opportunities.length];
    const type = activityTypes[i % activityTypes.length];
    await prisma.activityEvent.create({
      data: {
        opportunityId: opp.id,
        type,
        description: `Actividad de tipo ${type}`,
        note: `Nota de seguimiento para la oportunidad`,
        actorId: (i % 2 === 0 ? advisor1 : advisor2).id,
        createdAt: randomDate(new Date('2026-01-01'), new Date('2026-06-01')),
      },
    });
  }

  // ─── Calendar Events ──────────────────────────────
  for (let i = 0; i < 8; i++) {
    const opp = opportunities[i % opportunities.length];
    const advisor = i % 2 === 0 ? advisor1 : advisor2;
    await prisma.calendarEvent.create({
      data: {
        ownerId: advisor.id,
        opportunityId: opp.id,
        title: `Reunión de seguimiento #${i + 1}`,
        description: `Seguimiento con ${opp.id}`,
        eventType: i % 3 === 0 ? 'CALL' : i % 3 === 1 ? 'MEETING' : 'OTHER',
        startDate: randomDate(new Date('2026-07-01'), new Date('2026-07-31')),
        endDate: randomDate(new Date('2026-08-01'), new Date('2026-08-15')),
      },
    });
  }

  // ─── Reminders ──────────────────────────────────────
  for (let i = 0; i < 5; i++) {
    const opp = opportunities[i % opportunities.length];
    const advisor = i % 2 === 0 ? advisor1 : advisor2;
    await prisma.reminder.create({
      data: {
        ownerId: advisor.id,
        opportunityId: opp.id,
        title: `Recordatorio #${i + 1}`,
        description: `No olvides contactar al lead`,
        remindAt: randomDate(new Date('2026-07-15'), new Date('2026-08-15')),
        isSent: i < 2,
      },
    });
  }

  // ─── Automation Rules ──────────────────────────────
  const ruleDefs = [
    { name: 'Recordatorio seguimiento', trigger: 'FOLLOW_UP', config: { maxDays: 3, stageName: 'Nuevo Lead' } },
    { name: 'Alerta inactividad 7 días', trigger: 'INACTIVITY', config: { maxDays: 7 } },
    { name: 'Auto-task al calificar', trigger: 'AUTO_TASK', config: { taskType: 'EMAIL', fromStage: '', toStage: 'Calificado' } },
  ];

  for (const r of ruleDefs) {
    await prisma.automationRule.create({
      data: { name: r.name, trigger: r.trigger, config: r.config as any, isActive: true },
    });
  }

  // ─── Documents ──────────────────────────────────────
  for (let i = 0; i < 6; i++) {
    const opp = opportunities[i % opportunities.length];
    await prisma.document.create({
      data: {
        name: `Documento_${i + 1}.pdf`,
        type: i % 3 === 0 ? 'CONTRACT' : i % 3 === 1 ? 'ID' : 'OTHER',
        url: `https://docs.udicrm.com/${i + 1}.pdf`,
        description: `Documento de respaldo`,
        opportunityId: opp.id,
        uploadedBy: adminUser.id,
      },
    });
  }

  // ─── Notifications ──────────────────────────────────
  const notifData = [
    { userId: advisor1.id, title: 'Nuevo lead asignado', message: 'Se te ha asignado un nuevo lead', type: 'ASSIGNMENT', link: '/opportunities' },
    { userId: advisor1.id, title: 'Recordatorio de seguimiento', message: 'Tienes 3 leads sin actividad en 5 días', type: 'REMINDER', link: '/opportunities' },
    { userId: advisor2.id, title: 'Matriculación confirmada', message: 'Un lead se ha matriculado exitosamente', type: 'ENROLLMENT', link: '/opportunities' },
    { userId: advisor2.id, title: 'Cambio de etapa', message: 'Un lead avanzó a "En Negociación"', type: 'STAGE_CHANGE', link: '/opportunities' },
    { userId: adminUser.id, title: 'Informe semanal disponible', message: 'El informe de rendimiento semanal está listo', type: 'SYSTEM', link: '/dashboard' },
  ];

  for (const n of notifData) {
    await prisma.notification.create({ data: n });
  }

  // ─── AdvisorProgram assignments ────────────────────
  for (let i = 0; i < programs.length; i++) {
    await prisma.advisorProgram.create({
      data: {
        advisorId: i % 2 === 0 ? advisor1.id : advisor2.id,
        programId: programs[i].id,
      },
    }).catch(() => {});
  }

  console.log('Seed completed successfully');
  console.log(`  Users: 5`);
  console.log(`  Faculties: ${faculties.length}`);
  console.log(`  Programs: ${programs.length}`);
  console.log(`  Pipeline stages: ${stages.length}`);
  console.log(`  Contacts: ${contacts.length}`);
  console.log(`  Opportunities: ${opportunities.length}`);
  console.log(`  Campaigns: ${campaigns.length}`);
  console.log(`  Documents: 6`);
  console.log(`  Notifications: 5`);
  console.log(`  Automation rules: 3`);
  console.log(`  Calendar events: 8`);
  console.log(`  Reminders: 5`);
  console.log(`  Activity events: 15`);
  console.log(`  Stage transitions: 10`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
