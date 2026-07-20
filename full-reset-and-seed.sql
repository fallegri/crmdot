-- ============================================================
-- UDI CRM - Full Database Reset + Schema + Seed
-- Ejecutar en SQL Editor de Neon.tech
-- ============================================================

-- Eliminar todo (orden inverso a dependencias)
DROP TABLE IF EXISTS "Notification" CASCADE;
DROP TABLE IF EXISTS "Document" CASCADE;
DROP TABLE IF EXISTS "AutomationLog" CASCADE;
DROP TABLE IF EXISTS "AutomationRule" CASCADE;
DROP TABLE IF EXISTS "Reminder" CASCADE;
DROP TABLE IF EXISTS "CalendarEvent" CASCADE;
DROP TABLE IF EXISTS "ActivityEvent" CASCADE;
DROP TABLE IF EXISTS "StageTransition" CASCADE;
DROP TABLE IF EXISTS "Opportunity" CASCADE;
DROP TABLE IF EXISTS "AdvisorProgram" CASCADE;
DROP TABLE IF EXISTS "DuplicateFlag" CASCADE;
DROP TABLE IF EXISTS "Campaign" CASCADE;
DROP TABLE IF EXISTS "Cohort" CASCADE;
DROP TABLE IF EXISTS "Program" CASCADE;
DROP TABLE IF EXISTS "Faculty" CASCADE;
DROP TABLE IF EXISTS "PipelineStage" CASCADE;
DROP TABLE IF EXISTS "Contact" CASCADE;
DROP TABLE IF EXISTS "RefreshToken" CASCADE;
DROP TABLE IF EXISTS "Session" CASCADE;
DROP TABLE IF EXISTS "AuditLog" CASCADE;
DROP TABLE IF EXISTS "RolePermission" CASCADE;
DROP TABLE IF EXISTS "Permission" CASCADE;
DROP TABLE IF EXISTS "Role" CASCADE;
DROP TABLE IF EXISTS "User" CASCADE;

DROP TYPE IF EXISTS "RoleEnum" CASCADE;
DROP TYPE IF EXISTS "Modality" CASCADE;
DROP TYPE IF EXISTS "OpportunitySource" CASCADE;

-- ============================================================
-- ENUMS
-- ============================================================
CREATE TYPE "RoleEnum" AS ENUM ('ADMIN', 'DIRECTOR', 'SUPERVISOR', 'ADVISOR');
CREATE TYPE "Modality" AS ENUM ('PRESENTIAL', 'ONLINE', 'HYBRID');
CREATE TYPE "OpportunitySource" AS ENUM ('MANUAL', 'WEBSITE', 'REFERRAL', 'CAMPAIGN', 'SOCIAL_MEDIA', 'WHATSAPP', 'CALL_CENTER', 'OTHER');

-- ============================================================
-- TABLES
-- ============================================================
CREATE TABLE "User" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  "passwordHash" TEXT NOT NULL,
  "firstName" TEXT NOT NULL,
  "lastName" TEXT NOT NULL,
  role "RoleEnum" NOT NULL,
  "isActive" BOOLEAN NOT NULL DEFAULT TRUE,
  "twoFactorSecret" TEXT,
  "isTwoFactorEnabled" BOOLEAN NOT NULL DEFAULT FALSE,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE "Role" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE "Permission" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  module TEXT NOT NULL,
  action TEXT NOT NULL,
  description TEXT,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE "RolePermission" (
  "roleId" TEXT NOT NULL REFERENCES "Role"(id) ON DELETE CASCADE,
  "permissionId" TEXT NOT NULL REFERENCES "Permission"(id) ON DELETE CASCADE,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY ("roleId", "permissionId")
);

CREATE TABLE "Session" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "userId" TEXT NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  "ipAddress" TEXT,
  "userAgent" TEXT,
  "isRevoked" BOOLEAN NOT NULL DEFAULT FALSE,
  "expiresAt" TIMESTAMPTZ NOT NULL,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "revokedAt" TIMESTAMPTZ
);
CREATE INDEX ON "Session"("userId");
CREATE INDEX ON "Session"(token);

CREATE TABLE "RefreshToken" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "userId" TEXT NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  "expiresAt" TIMESTAMPTZ NOT NULL,
  "isRevoked" BOOLEAN NOT NULL DEFAULT FALSE,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "revokedAt" TIMESTAMPTZ
);
CREATE INDEX ON "RefreshToken"("userId");
CREATE INDEX ON "RefreshToken"(token);

CREATE TABLE "AuditLog" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "actorId" TEXT REFERENCES "User"(id),
  action TEXT NOT NULL,
  entity TEXT NOT NULL,
  "entityId" TEXT,
  diff JSONB,
  metadata JSONB,
  "ipAddress" TEXT,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX ON "AuditLog"("actorId");
CREATE INDEX ON "AuditLog"(entity);
CREATE INDEX ON "AuditLog"("entityId");
CREATE INDEX ON "AuditLog"(action);
CREATE INDEX ON "AuditLog"("createdAt");

CREATE TABLE "Faculty" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  code TEXT NOT NULL UNIQUE,
  description TEXT,
  "isActive" BOOLEAN NOT NULL DEFAULT TRUE,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE "Program" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "facultyId" TEXT NOT NULL REFERENCES "Faculty"(id),
  name TEXT NOT NULL,
  code TEXT NOT NULL UNIQUE,
  description TEXT,
  modality "Modality" NOT NULL,
  duration TEXT,
  price DECIMAL,
  currency TEXT NOT NULL DEFAULT 'ARS',
  "hasScholarship" BOOLEAN NOT NULL DEFAULT FALSE,
  "scholarshipInfo" TEXT,
  quota INTEGER,
  "isActive" BOOLEAN NOT NULL DEFAULT TRUE,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX ON "Program"("facultyId");
CREATE INDEX ON "Program"(modality);

CREATE TABLE "Cohort" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "programId" TEXT NOT NULL REFERENCES "Program"(id),
  name TEXT NOT NULL,
  code TEXT NOT NULL UNIQUE,
  "startDate" TIMESTAMPTZ,
  "endDate" TIMESTAMPTZ,
  "enrollmentEnd" TIMESTAMPTZ,
  quota INTEGER,
  "isActive" BOOLEAN NOT NULL DEFAULT TRUE,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX ON "Cohort"("programId");
CREATE INDEX ON "Cohort"(code);

CREATE TABLE "PipelineStage" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  "displayOrder" INTEGER NOT NULL,
  "isTerminal" BOOLEAN NOT NULL DEFAULT FALSE,
  "isActive" BOOLEAN NOT NULL DEFAULT TRUE,
  color TEXT,
  probability REAL DEFAULT 0,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE "Contact" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "firstName" TEXT NOT NULL,
  "lastName" TEXT NOT NULL,
  "identityDocument" TEXT UNIQUE,
  email TEXT UNIQUE,
  phone TEXT,
  "alternativePhone" TEXT,
  city TEXT,
  province TEXT,
  country TEXT DEFAULT 'Argentina',
  "birthDate" TIMESTAMPTZ,
  gender TEXT,
  notes TEXT,
  "isActive" BOOLEAN NOT NULL DEFAULT TRUE,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE "DuplicateFlag" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "contactId" TEXT NOT NULL REFERENCES "Contact"(id) ON DELETE CASCADE,
  "potentialDuplicateId" TEXT NOT NULL REFERENCES "Contact"(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  "isResolved" BOOLEAN NOT NULL DEFAULT FALSE,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "resolvedAt" TIMESTAMPTZ,
  "resolvedById" TEXT
);
CREATE INDEX ON "DuplicateFlag"("contactId");
CREATE INDEX ON "DuplicateFlag"("potentialDuplicateId");

CREATE TABLE "Campaign" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  channel TEXT,
  source TEXT,
  cost DECIMAL DEFAULT 0,
  "startDate" TIMESTAMPTZ,
  "endDate" TIMESTAMPTZ,
  "isActive" BOOLEAN NOT NULL DEFAULT TRUE,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX ON "Campaign"(channel);
CREATE INDEX ON "Campaign"(source);

CREATE TABLE "Opportunity" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "contactId" TEXT NOT NULL REFERENCES "Contact"(id),
  "programId" TEXT NOT NULL REFERENCES "Program"(id),
  "cohortId" TEXT REFERENCES "Cohort"(id),
  "pipelineStageId" TEXT NOT NULL REFERENCES "PipelineStage"(id),
  "ownerId" TEXT REFERENCES "User"(id),
  source "OpportunitySource" NOT NULL DEFAULT 'MANUAL',
  "campaignId" TEXT REFERENCES "Campaign"(id),
  channel TEXT,
  "isEnrolled" BOOLEAN NOT NULL DEFAULT FALSE,
  "enrolledAt" TIMESTAMPTZ,
  "enrolledBy" TEXT,
  "enrollmentNote" TEXT,
  notes TEXT,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX ON "Opportunity"("contactId");
CREATE INDEX ON "Opportunity"("programId");
CREATE INDEX ON "Opportunity"("ownerId");
CREATE INDEX ON "Opportunity"("pipelineStageId");
CREATE INDEX ON "Opportunity"(source);

CREATE TABLE "StageTransition" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "opportunityId" TEXT NOT NULL REFERENCES "Opportunity"(id) ON DELETE CASCADE,
  "fromStageId" TEXT REFERENCES "PipelineStage"(id),
  "toStageId" TEXT NOT NULL REFERENCES "PipelineStage"(id),
  "actorId" TEXT,
  note TEXT,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX ON "StageTransition"("opportunityId");
CREATE INDEX ON "StageTransition"("createdAt");

CREATE TABLE "AdvisorProgram" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "advisorId" TEXT NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
  "programId" TEXT NOT NULL REFERENCES "Program"(id) ON DELETE CASCADE,
  "isActive" BOOLEAN NOT NULL DEFAULT TRUE,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE ("advisorId", "programId")
);
CREATE INDEX ON "AdvisorProgram"("programId");

CREATE TABLE "ActivityEvent" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "opportunityId" TEXT NOT NULL REFERENCES "Opportunity"(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  description TEXT NOT NULL,
  note TEXT,
  "actorId" TEXT,
  metadata JSONB,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX ON "ActivityEvent"("opportunityId");
CREATE INDEX ON "ActivityEvent"("createdAt");

CREATE TABLE "CalendarEvent" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "ownerId" TEXT NOT NULL REFERENCES "User"(id),
  title TEXT NOT NULL,
  description TEXT,
  "eventType" TEXT NOT NULL DEFAULT 'OTHER',
  "startDate" TIMESTAMPTZ NOT NULL,
  "endDate" TIMESTAMPTZ,
  "isAllDay" BOOLEAN NOT NULL DEFAULT FALSE,
  "opportunityId" TEXT REFERENCES "Opportunity"(id),
  color TEXT,
  "isActive" BOOLEAN NOT NULL DEFAULT TRUE,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX ON "CalendarEvent"("ownerId");
CREATE INDEX ON "CalendarEvent"("startDate");
CREATE INDEX ON "CalendarEvent"("opportunityId");

CREATE TABLE "Reminder" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "ownerId" TEXT NOT NULL REFERENCES "User"(id),
  title TEXT NOT NULL,
  description TEXT,
  "remindAt" TIMESTAMPTZ NOT NULL,
  "isSent" BOOLEAN NOT NULL DEFAULT FALSE,
  "opportunityId" TEXT REFERENCES "Opportunity"(id),
  "calendarEventId" TEXT REFERENCES "CalendarEvent"(id),
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX ON "Reminder"("ownerId");
CREATE INDEX ON "Reminder"("remindAt");

CREATE TABLE "AutomationRule" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  trigger TEXT NOT NULL,
  config JSONB NOT NULL,
  "isActive" BOOLEAN NOT NULL DEFAULT TRUE,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE "AutomationLog" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "ruleId" TEXT NOT NULL REFERENCES "AutomationRule"(id) ON DELETE CASCADE,
  trigger TEXT NOT NULL,
  action TEXT NOT NULL,
  "entityId" TEXT,
  result TEXT,
  metadata JSONB,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX ON "AutomationLog"("ruleId");
CREATE INDEX ON "AutomationLog"("createdAt");

CREATE TABLE "Document" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'OTHER',
  url TEXT NOT NULL,
  description TEXT,
  "opportunityId" TEXT NOT NULL REFERENCES "Opportunity"(id) ON DELETE CASCADE,
  "uploadedBy" TEXT NOT NULL,
  "uploadedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX ON "Document"("opportunityId");

CREATE TABLE "Notification" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid(),
  "userId" TEXT NOT NULL REFERENCES "User"(id),
  title TEXT NOT NULL,
  message TEXT,
  type TEXT NOT NULL DEFAULT 'SYSTEM',
  link TEXT,
  "isRead" BOOLEAN NOT NULL DEFAULT FALSE,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX ON "Notification"("userId");
CREATE INDEX ON "Notification"("userId", "isRead");

-- ============================================================
-- SEED DATA
-- ============================================================
WITH
admin AS (
  INSERT INTO "User" (email, "passwordHash", "firstName", "lastName", role)
  VALUES ('admin@udicrm.com', '$2a$10$TVEIp3CZccRQt2nHdOkMKu3k8gP7mJNRY1W0V2WcA.n7YQtM7vAIK', 'Admin', 'User', 'ADMIN')
  RETURNING id
),
advisor1 AS (
  INSERT INTO "User" (email, "passwordHash", "firstName", "lastName", role)
  VALUES ('asesor1@udicrm.com', '$2a$10$/2Jkil5PIeaskvmsV6P2He6Fwe0hZp/n4Ij5Az/4IaA4RTxIudr2i', 'Laura', 'González', 'ADVISOR')
  RETURNING id
),
advisor2 AS (
  INSERT INTO "User" (email, "passwordHash", "firstName", "lastName", role)
  VALUES ('asesor2@udicrm.com', '$2a$10$/2Jkil5PIeaskvmsV6P2He6Fwe0hZp/n4Ij5Az/4IaA4RTxIudr2i', 'Pedro', 'Ramírez', 'ADVISOR')
  RETURNING id
),
f_ing AS (
  INSERT INTO "Faculty" (name, code) VALUES ('Facultad de Ingeniería', 'FAC_ING') RETURNING id
),
f_sal AS (
  INSERT INTO "Faculty" (name, code) VALUES ('Facultad de Ciencias de la Salud', 'FAC_SAL') RETURNING id
),
f_emp AS (
  INSERT INTO "Faculty" (name, code) VALUES ('Facultad de Ciencias Empresariales', 'FAC_EMP') RETURNING id
),
p_ing_sis AS (
  INSERT INTO "Program" ("facultyId", name, code, modality, duration, price, "hasScholarship")
  SELECT id, 'Ingeniería en Sistemas', 'ING_SIS', 'PRESENTIAL', '5 años', 150000, TRUE FROM f_ing RETURNING id
),
p_ing_sof AS (
  INSERT INTO "Program" ("facultyId", name, code, modality, duration, price, "hasScholarship")
  SELECT id, 'Ingeniería en Software', 'ING_SOF', 'ONLINE', '4 años', 120000, TRUE FROM f_ing RETURNING id
),
p_med AS (
  INSERT INTO "Program" ("facultyId", name, code, modality, duration, price, "hasScholarship")
  SELECT id, 'Medicina', 'MED_01', 'PRESENTIAL', '6 años', 200000, TRUE FROM f_sal RETURNING id
),
p_enf AS (
  INSERT INTO "Program" ("facultyId", name, code, modality, duration, price, "hasScholarship")
  SELECT id, 'Enfermería', 'ENF_01', 'PRESENTIAL', '4 años', 100000, TRUE FROM f_sal RETURNING id
),
p_adm AS (
  INSERT INTO "Program" ("facultyId", name, code, modality, duration, price, "hasScholarship")
  SELECT id, 'Administración de Empresas', 'ADM_01', 'HYBRID', '4 años', 90000, TRUE FROM f_emp RETURNING id
),
p_con AS (
  INSERT INTO "Program" ("facultyId", name, code, modality, duration, price, "hasScholarship")
  SELECT id, 'Contaduría Pública', 'CON_01', 'ONLINE', '4 años', 80000, TRUE FROM f_emp RETURNING id
),
stages(stage_id, stage_name, display_order, prob, color, is_terminal) AS (
  VALUES
    (gen_random_uuid(), 'Nuevo Lead', 1, 0.05, '#6366f1', FALSE),
    (gen_random_uuid(), 'Contactado', 2, 0.1, '#8b5cf6', FALSE),
    (gen_random_uuid(), 'Calificado', 3, 0.25, '#a855f7', FALSE),
    (gen_random_uuid(), 'En Negociación', 4, 0.5, '#ec4899', FALSE),
    (gen_random_uuid(), 'Propuesta Enviada', 5, 0.7, '#f97316', FALSE),
    (gen_random_uuid(), 'Cierre Ganado', 6, 1.0, '#22c55e', TRUE),
    (gen_random_uuid(), 'Cierre Perdido', 7, 0.0, '#ef4444', TRUE)
),
inserted_stages AS (
  INSERT INTO "PipelineStage" (id, name, "displayOrder", probability, color, "isTerminal")
  SELECT stage_id, stage_name, display_order, prob, color, is_terminal FROM stages
  RETURNING id, name
),
contacts_data(contact_id, first_name, last_name, doc, email, phone) AS (
  VALUES
    (gen_random_uuid(), 'Juan', 'Pérez', 'DNI12345678', 'juan@example.com', '+54111234567'),
    (gen_random_uuid(), 'Ana', 'Martínez', 'DNI23456789', 'ana@example.com', '+54112345678'),
    (gen_random_uuid(), 'Luis', 'García', 'DNI34567890', 'luis@example.com', '+54113456789'),
    (gen_random_uuid(), 'Sofía', 'López', 'DNI45678901', 'sofia@example.com', '+54114567890'),
    (gen_random_uuid(), 'Diego', 'Fernández', 'DNI56789012', 'diego@example.com', '+54115678901'),
    (gen_random_uuid(), 'Valentina', 'Rodríguez', 'DNI67890123', 'valentina@example.com', '+54116789012'),
    (gen_random_uuid(), 'Martín', 'Díaz', 'DNI78901234', 'martin@example.com', '+54117890123'),
    (gen_random_uuid(), 'Camila', 'Torres', 'DNI89012345', 'camila@example.com', '+54118901234'),
    (gen_random_uuid(), 'Federico', 'Moreno', 'DNI90123456', 'federico@example.com', '+54119012345'),
    (gen_random_uuid(), 'Florencia', 'Álvarez', 'DNI01234567', 'florencia@example.com', '+54110123456')
),
inserted_contacts AS (
  INSERT INTO "Contact" (id, "firstName", "lastName", "identityDocument", email, phone)
  SELECT contact_id, first_name, last_name, doc, email, phone FROM contacts_data
  RETURNING id
),
camp1 AS (
  INSERT INTO "Campaign" (name, channel, source, cost, "startDate", "endDate")
  VALUES ('Campaña Verano 2026', 'Facebook Ads', 'SOCIAL_MEDIA', 50000, '2026-01-01', '2026-03-31')
  RETURNING id
),
camp2 AS (
  INSERT INTO "Campaign" (name, channel, source, cost, "startDate", "endDate")
  VALUES ('Campaña Google Ads', 'Google Search', 'WEBSITE', 75000, '2026-02-01', '2026-06-30')
  RETURNING id
),
camp3 AS (
  INSERT INTO "Campaign" (name, channel, source, cost, "startDate", "endDate")
  VALUES ('Open Day Virtual', 'Instagram', 'CAMPAIGN', 10000, '2026-03-15', '2026-03-16')
  RETURNING id
),
all_programs AS (
  SELECT id, ROW_NUMBER() OVER (ORDER BY id) AS rn FROM "Program"
),
all_contacts AS (
  SELECT id, ROW_NUMBER() OVER (ORDER BY id) AS rn FROM "Contact"
),
all_stages AS (
  SELECT id, ROW_NUMBER() OVER (ORDER BY "displayOrder") AS rn FROM "PipelineStage"
),
all_campaigns AS (
  SELECT id, ROW_NUMBER() OVER (ORDER BY id) AS rn FROM "Campaign"
),
opps AS (
  INSERT INTO "Opportunity" ("contactId", "programId", "pipelineStageId", "ownerId", source, "campaignId", channel, notes)
  SELECT
    c.id,
    p.id,
    s.id,
    CASE WHEN i % 2 = 0 THEN (SELECT id FROM advisor1) ELSE (SELECT id FROM advisor2) END,
    (ARRAY['SOCIAL_MEDIA','WEBSITE','MANUAL','CAMPAIGN','REFERRAL'])[(i % 5) + 1]::"OpportunitySource",
    CASE WHEN i < 10 THEN ca.id ELSE NULL END,
    CASE WHEN i < 10 THEN ca.channel ELSE NULL END,
    'Lead generado'
  FROM generate_series(0, 19) AS i
  JOIN all_contacts c ON c.rn = (i % 10) + 1
  JOIN all_programs p ON p.rn = (i % 6) + 1
  JOIN all_stages s ON s.rn = (i % 7) + 1
  LEFT JOIN all_campaigns ca ON ca.rn = (i % 3) + 1 AND i < 10
  RETURNING id
),
opps_ordered AS (
  SELECT id, ROW_NUMBER() OVER (ORDER BY "createdAt") AS rn FROM "Opportunity"
),
step1 AS (
  INSERT INTO "StageTransition" ("opportunityId", "fromStageId", "toStageId", "actorId", note, "createdAt")
  SELECT
    o.id,
    (SELECT id FROM "PipelineStage" WHERE "displayOrder" = (i % 5)),
    (SELECT id FROM "PipelineStage" WHERE "displayOrder" = LEAST((i % 5) + 1, 5)),
    (SELECT id FROM admin),
    'Transición',
    TIMESTAMPTZ '2026-01-01' + random() * (TIMESTAMPTZ '2026-06-01' - TIMESTAMPTZ '2026-01-01')
  FROM generate_series(0, 9) AS i
  JOIN opps_ordered o ON o.rn = i + 1
  RETURNING id
),
act AS (
  INSERT INTO "ActivityEvent" ("opportunityId", type, description, note, "actorId", "createdAt")
  SELECT
    o.id,
    (ARRAY['CALL','EMAIL','WHATSAPP','MEETING','NOTE'])[(i % 5) + 1],
    'Actividad',
    'Seguimiento',
    CASE WHEN i % 2 = 0 THEN (SELECT id FROM advisor1) ELSE (SELECT id FROM advisor2) END,
    TIMESTAMPTZ '2026-01-01' + random() * (TIMESTAMPTZ '2026-06-01' - TIMESTAMPTZ '2026-01-01')
  FROM generate_series(0, 14) AS i
  JOIN opps_ordered o ON o.rn = (i % 20) + 1
  RETURNING id
),
cal AS (
  INSERT INTO "CalendarEvent" ("ownerId", "opportunityId", title, "eventType", "startDate", "endDate")
  SELECT
    CASE WHEN i % 2 = 0 THEN (SELECT id FROM advisor1) ELSE (SELECT id FROM advisor2) END,
    o.id,
    'Reunión #' || (i + 1),
    CASE WHEN i % 3 = 0 THEN 'CALL' WHEN i % 3 = 1 THEN 'MEETING' ELSE 'OTHER' END,
    TIMESTAMPTZ '2026-07-01' + random() * (TIMESTAMPTZ '2026-07-31' - TIMESTAMPTZ '2026-07-01'),
    TIMESTAMPTZ '2026-08-01' + random() * (TIMESTAMPTZ '2026-08-15' - TIMESTAMPTZ '2026-08-01')
  FROM generate_series(0, 7) AS i
  JOIN opps_ordered o ON o.rn = (i % 20) + 1
  RETURNING id
),
rem AS (
  INSERT INTO "Reminder" ("ownerId", "opportunityId", title, description, "remindAt", "isSent")
  SELECT
    CASE WHEN i % 2 = 0 THEN (SELECT id FROM advisor1) ELSE (SELECT id FROM advisor2) END,
    o.id,
    'Recordatorio #' || (i + 1),
    'Contactar al lead',
    TIMESTAMPTZ '2026-07-15' + random() * (TIMESTAMPTZ '2026-08-15' - TIMESTAMPTZ '2026-07-15'),
    i < 2
  FROM generate_series(0, 4) AS i
  JOIN opps_ordered o ON o.rn = (i % 20) + 1
  RETURNING id
),
rules_inserted AS (
  INSERT INTO "AutomationRule" (id, name, trigger, config)
  VALUES
    ('Recordatorio_seguimiento', 'Recordatorio seguimiento', 'FOLLOW_UP', '{"maxDays":3,"stageName":"Nuevo Lead"}'),
    ('Alerta_inactividad_7_dias', 'Alerta inactividad 7 días', 'INACTIVITY', '{"maxDays":7}'),
    ('Auto_task_al_calificar', 'Auto-task al calificar', 'AUTO_TASK', '{"taskType":"EMAIL","fromStage":"","toStage":"Calificado"}')
  RETURNING id
),
docs AS (
  INSERT INTO "Document" (name, type, url, "opportunityId", "uploadedBy")
  SELECT
    'Documento_' || (i + 1) || '.pdf',
    CASE WHEN i % 3 = 0 THEN 'CONTRACT' WHEN i % 3 = 1 THEN 'ID' ELSE 'OTHER' END,
    'https://docs.udicrm.com/' || (i + 1) || '.pdf',
    o.id,
    (SELECT id FROM admin)
  FROM generate_series(0, 5) AS i
  JOIN opps_ordered o ON o.rn = (i % 20) + 1
  RETURNING id
),
notif AS (
  INSERT INTO "Notification" ("userId", title, type, link)
  VALUES
    ((SELECT id FROM advisor1), 'Nuevo lead asignado', 'ASSIGNMENT', '/opportunities'),
    ((SELECT id FROM advisor1), 'Recordatorio de seguimiento', 'REMINDER', '/opportunities'),
    ((SELECT id FROM advisor2), 'Matriculación confirmada', 'ENROLLMENT', '/opportunities'),
    ((SELECT id FROM advisor2), 'Cambio de etapa', 'STAGE_CHANGE', '/opportunities'),
    ((SELECT id FROM admin), 'Informe semanal disponible', 'SYSTEM', '/dashboard')
  RETURNING id
),
adv_prog AS (
  INSERT INTO "AdvisorProgram" ("advisorId", "programId")
  SELECT
    CASE WHEN (ROW_NUMBER() OVER (ORDER BY p.id)) % 2 = 0 THEN (SELECT id FROM advisor1) ELSE (SELECT id FROM advisor2) END,
    p.id
  FROM "Program" p
  ON CONFLICT DO NOTHING
  RETURNING id
)
SELECT 'Seed completado exitosamente' AS resultado;
