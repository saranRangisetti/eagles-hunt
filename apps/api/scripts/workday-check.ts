import 'dotenv/config';
import { eq } from 'drizzle-orm';
import { db } from '../src/db/client';
import { companies } from '../src/db/schema';
import { crawlWorkdayCompany } from '../src/services/crawlers/workday';

const tries = [
  'nvidia-careers',
  'salesforce-careers',
  'cisco-careers',
  'paypal-careers',
  'intuit-careers',
  'hp-careers',
];

async function main() {
  for (const slug of tries) {
    const [c] = await db.select().from(companies).where(eq(companies.slug, slug));
    if (!c?.wdTenant || !c.wdCluster || !c.wdSite) {
      console.log(slug, 'missing');
      continue;
    }
    try {
      const r = await crawlWorkdayCompany({
        companyId: c.id,
        tenant: c.wdTenant,
        cluster: c.wdCluster,
        site: c.wdSite,
        skipDetails: true,
      });
      console.log(slug, '→', r);
    } catch (e) {
      console.log(slug, 'failed:', (e as Error).message);
    }
  }
}

main().then(() => process.exit(0));
