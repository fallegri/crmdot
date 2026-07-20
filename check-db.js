const fs = require('fs');
const path = require('path');

const envPath = path.join(__dirname, 'apps', 'api', '.env');
const envContent = fs.readFileSync(envPath, 'utf8');
const dbUrlLine = envContent.split('\n').find(l => l.startsWith('DATABASE_URL'));
const dbUrl = dbUrlLine.split('=').slice(1).join('=').trim();

process.env.DATABASE_URL = dbUrl;

const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

async function main() {
  const tables = await p.$queryRawUnsafe("SELECT table_name FROM information_schema.tables WHERE table_schema='public'");
  console.log('Tablas (' + tables.length + '):');
  tables.forEach(t => console.log('  - ' + t.table_name));
  
  console.log('\nRegistros:');
  console.log('  Users:', await p.user.count());
  console.log('  Contacts:', await p.contact.count());
  console.log('  Opportunities:', await p.opportunity.count());
  console.log('  Campaigns:', await p.campaign.count());
  console.log('  PipelineStages:', await p.pipelineStage.count());
  console.log('  AutomationRules:', await p.automationRule.count());
  console.log('  Notifications:', await p.notification.count());
  console.log('  Documents:', await p.document.count());
  
  await p.$disconnect();
}

main().catch(e => { console.error(e.message); process.exit(1); });
