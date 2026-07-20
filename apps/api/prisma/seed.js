const { PrismaClient } = require('@prisma/client');
const bcryptjs = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Cleaning duplicates...');
  await prisma.notification.deleteMany({});
  await prisma.document.deleteMany({});
  await prisma.automationLog.deleteMany({});
  await prisma.reminder.deleteMany({});
  await prisma.calendarEvent.deleteMany({});
  await prisma.activityEvent.deleteMany({});
  await prisma.stageTransition.deleteMany({});
  await prisma.opportunity.deleteMany({});
  await prisma.campaign.deleteMany({ where: { name: { not: '' } } });
  await prisma.advisorProgram.deleteMany({});
  console.log('Cleaned.');

  const adminPassword = await bcryptjs.hash('admin123', 10);
  const password = await bcryptjs.hash('password123', 10);

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@udicrm.com' },
    update: {},
    create: { email: 'admin@udicrm.com', passwordHash: adminPassword, firstName: 'Admin', lastName: 'User', role: 'ADMIN', isActive: true },
  });

  const advisor1 = await prisma.user.upsert({ where: { email: 'asesor1@udicrm.com' }, update: {}, create: { email: 'asesor1@udicrm.com', passwordHash: password, firstName: 'Laura', lastName: 'González', role: 'ADVISOR', isActive: true } });
  const advisor2 = await prisma.user.upsert({ where: { email: 'asesor2@udicrm.com' }, update: {}, create: { email: 'asesor2@udicrm.com', passwordHash: password, firstName: 'Pedro', lastName: 'Ramírez', role: 'ADVISOR', isActive: true } });

  const faculties = await Promise.all([
    prisma.faculty.upsert({ where: { code: 'FAC_ING' }, update: {}, create: { name: 'Facultad de Ingeniería', code: 'FAC_ING' } }),
    prisma.faculty.upsert({ where: { code: 'FAC_SAL' }, update: {}, create: { name: 'Facultad de Ciencias de la Salud', code: 'FAC_SAL' } }),
    prisma.faculty.upsert({ where: { code: 'FAC_EMP' }, update: {}, create: { name: 'Facultad de Ciencias Empresariales', code: 'FAC_EMP' } }),
  ]);

  const programDefs = [
    { facultyCode: 'FAC_ING', name: 'Ingeniería en Sistemas', code: 'ING_SIS', modality: 'PRESENTIAL', duration: '5 años', price: 150000 },
    { facultyCode: 'FAC_ING', name: 'Ingeniería en Software', code: 'ING_SOF', modality: 'ONLINE', duration: '4 años', price: 120000 },
    { facultyCode: 'FAC_SAL', name: 'Medicina', code: 'MED_01', modality: 'PRESENTIAL', duration: '6 años', price: 200000 },
    { facultyCode: 'FAC_SAL', name: 'Enfermería', code: 'ENF_01', modality: 'PRESENTIAL', duration: '4 años', price: 100000 },
    { facultyCode: 'FAC_EMP', name: 'Administración de Empresas', code: 'ADM_01', modality: 'HYBRID', duration: '4 años', price: 90000 },
    { facultyCode: 'FAC_EMP', name: 'Contaduría Pública', code: 'CON_01', modality: 'ONLINE', duration: '4 años', price: 80000 },
  ];

  const programs = [];
  for (const p of programDefs) {
    const faculty = faculties.find((f) => f.code === p.facultyCode);
    if (faculty) {
      const prog = await prisma.program.upsert({
        where: { code: p.code }, update: {},
        create: { facultyId: faculty.id, name: p.name, code: p.code, modality: p.modality, duration: p.duration, price: p.price, hasScholarship: true },
      });
      programs.push(prog);
    }
  }

  const stageDefs = [
    { name: 'Nuevo Lead', displayOrder: 1, probability: 0.05, color: '#6366f1' },
    { name: 'Contactado', displayOrder: 2, probability: 0.1, color: '#8b5cf6' },
    { name: 'Calificado', displayOrder: 3, probability: 0.25, color: '#a855f7' },
    { name: 'En Negociación', displayOrder: 4, probability: 0.5, color: '#ec4899' },
    { name: 'Propuesta Enviada', displayOrder: 5, probability: 0.7, color: '#f97316' },
    { name: 'Cierre Ganado', displayOrder: 6, probability: 1, color: '#22c55e', isTerminal: true },
    { name: 'Cierre Perdido', displayOrder: 7, probability: 0, color: '#ef4444', isTerminal: true },
  ];

  const stages = [];
  for (const s of stageDefs) {
    const stage = await prisma.pipelineStage.upsert({
      where: { name: s.name }, update: {},
      create: { name: s.name, displayOrder: s.displayOrder, probability: s.probability, color: s.color, isTerminal: s.isTerminal || false },
    });
    stages.push(stage);
  }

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

  const contacts = [];
  for (const c of contactNames) {
    const contact = await prisma.contact.upsert({
      where: { identityDocument: c.doc }, update: {},
      create: { firstName: c.firstName, lastName: c.lastName, identityDocument: c.doc, email: c.email, phone: c.phone },
    });
    contacts.push(contact);
  }

  const campaignDefs = [
    { name: 'Campaña Verano 2026', channel: 'Facebook Ads', source: 'SOCIAL_MEDIA', cost: 50000, startDate: new Date('2026-01-01'), endDate: new Date('2026-03-31') },
    { name: 'Campaña Google Ads', channel: 'Google Search', source: 'WEBSITE', cost: 75000, startDate: new Date('2026-02-01'), endDate: new Date('2026-06-30') },
    { name: 'Open Day Virtual', channel: 'Instagram', source: 'CAMPAIGN', cost: 10000, startDate: new Date('2026-03-15'), endDate: new Date('2026-03-16') },
  ];

  const campaigns = [];
  for (const c of campaignDefs) {
    const campaign = await prisma.campaign.create({ data: c });
    campaigns.push(campaign);
  }

  const sources = ['SOCIAL_MEDIA', 'WEBSITE', 'MANUAL', 'CAMPAIGN', 'REFERRAL'];
  const opportunitiesData = [];
  for (let i = 0; i < 20; i++) {
    opportunitiesData.push({
      contactId: contacts[i % contacts.length].id,
      programId: programs[i % programs.length].id,
      pipelineStageId: stages[Math.min(i % 7, 6)].id,
      ownerId: (i % 2 === 0 ? advisor1 : advisor2).id,
      source: sources[i % sources.length],
      campaignId: i < 10 ? campaigns[i % campaigns.length].id : null,
      channel: i < 10 ? campaigns[i % campaigns.length].channel : null,
      notes: `Lead generado a través de ${sources[i % sources.length]}`,
    });
  }
  const created = await prisma.opportunity.createMany({ data: opportunitiesData });
  const opportunities = await prisma.opportunity.findMany({ take: 20, orderBy: { createdAt: 'asc' } });
  console.log(`Created ${created.count} opportunities`);

  await Promise.all(Array.from({ length: 10 }, (_, i) =>
    prisma.stageTransition.create({
      data: {
        opportunityId: opportunities[i].id,
        fromStageId: stages[Math.max(0, i % 5)].id,
        toStageId: stages[Math.min(i % 5 + 1, 4)].id,
        actorId: adminUser.id,
        note: `Transición`,
        createdAt: randomDate(new Date('2026-01-01'), new Date('2026-06-01')),
      },
    })
  ));

  const types = ['CALL', 'EMAIL', 'WHATSAPP', 'MEETING', 'NOTE'];
  const activityData = Array.from({ length: 15 }, (_, i) => ({
    opportunityId: opportunities[i % opportunities.length].id,
    type: types[i % types.length],
    description: `Actividad ${types[i % types.length]}`,
    note: 'Seguimiento',
    actorId: (i % 2 === 0 ? advisor1 : advisor2).id,
    createdAt: randomDate(new Date('2026-01-01'), new Date('2026-06-01')),
  }));
  await prisma.activityEvent.createMany({ data: activityData });

  const eventData = Array.from({ length: 8 }, (_, i) => ({
    ownerId: (i % 2 === 0 ? advisor1 : advisor2).id,
    opportunityId: opportunities[i % opportunities.length].id,
    title: `Reunión #${i + 1}`,
    eventType: i % 3 === 0 ? 'CALL' : i % 3 === 1 ? 'MEETING' : 'OTHER',
    startDate: randomDate(new Date('2026-07-01'), new Date('2026-07-31')),
    endDate: randomDate(new Date('2026-08-01'), new Date('2026-08-15')),
  }));
  await prisma.calendarEvent.createMany({ data: eventData });

  const reminderData = Array.from({ length: 5 }, (_, i) => ({
    ownerId: (i % 2 === 0 ? advisor1 : advisor2).id,
    opportunityId: opportunities[i % opportunities.length].id,
    title: `Recordatorio #${i + 1}`,
    description: 'Contactar al lead',
    remindAt: randomDate(new Date('2026-07-15'), new Date('2026-08-15')),
    isSent: i < 2,
  }));
  await prisma.reminder.createMany({ data: reminderData });

  const rules = [
    { name: 'Recordatorio seguimiento', trigger: 'FOLLOW_UP', config: { maxDays: 3, stageName: 'Nuevo Lead' } },
    { name: 'Alerta inactividad 7 días', trigger: 'INACTIVITY', config: { maxDays: 7 } },
    { name: 'Auto-task al calificar', trigger: 'AUTO_TASK', config: { taskType: 'EMAIL', fromStage: '', toStage: 'Calificado' } },
  ];
  for (const r of rules) {
    await prisma.automationRule.upsert({
      where: { id: r.name.replace(/\s+/g, '_') },
      update: {},
      create: { id: r.name.replace(/\s+/g, '_'), name: r.name, trigger: r.trigger, config: r.config, isActive: true },
    });
  }

  const docData = Array.from({ length: 6 }, (_, i) => ({
    name: `Documento_${i + 1}.pdf`,
    type: i % 3 === 0 ? 'CONTRACT' : i % 3 === 1 ? 'ID' : 'OTHER',
    url: `https://docs.udicrm.com/${i + 1}.pdf`,
    opportunityId: opportunities[i % opportunities.length].id,
    uploadedBy: adminUser.id,
  }));
  await prisma.document.createMany({ data: docData });

  await prisma.notification.createMany({
    data: [
      { userId: advisor1.id, title: 'Nuevo lead asignado', type: 'ASSIGNMENT', link: '/opportunities' },
      { userId: advisor1.id, title: 'Recordatorio de seguimiento', type: 'REMINDER', link: '/opportunities' },
      { userId: advisor2.id, title: 'Matriculación confirmada', type: 'ENROLLMENT', link: '/opportunities' },
      { userId: advisor2.id, title: 'Cambio de etapa', type: 'STAGE_CHANGE', link: '/opportunities' },
      { userId: adminUser.id, title: 'Informe semanal disponible', type: 'SYSTEM', link: '/dashboard' },
    ],
  });

  for (let i = 0; i < programs.length; i++) {
    await prisma.advisorProgram.upsert({
      where: { advisorId_programId: { advisorId: (i % 2 === 0 ? advisor1 : advisor2).id, programId: programs[i].id } },
      update: {},
      create: { advisorId: (i % 2 === 0 ? advisor1 : advisor2).id, programId: programs[i].id },
    }).catch(() => {});
  }

  console.log('Seed completed successfully');
}

function randomDate(start, end) {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

main()
  .catch((e) => { console.error('Seed failed:', e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
