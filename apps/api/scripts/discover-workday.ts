import 'dotenv/config';
import { eq } from 'drizzle-orm';
import { db } from '../src/db/client';
import { companies } from '../src/db/schema';

const CLUSTERS = ['wd1', 'wd5', 'wd12', 'wd103', 'wd2'];
const SITES = [
  'External',
  'careers',
  'Careers',
  'jobs',
  'External_Career_Site',
  'ExternalCareerSite',
  'External_Career',
  'External_Site',
];

interface Probe {
  tenant: string;
  cluster: string;
  site: string;
  total: number | null;
  ok: boolean;
}

async function probe(tenant: string, cluster: string, site: string): Promise<Probe> {
  const url = `https://${tenant}.${cluster}.myworkdayjobs.com/wday/cxs/${tenant}/${site}/jobs`;
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'User-Agent': 'eagles-hunt/0.1',
      },
      body: JSON.stringify({ appliedFacets: {}, limit: 1, offset: 0, searchText: '' }),
      signal: AbortSignal.timeout(8000),
    });
    if (res.ok) {
      const body = (await res.json()) as { total?: number };
      return { tenant, cluster, site, total: body.total ?? 0, ok: true };
    }
    return { tenant, cluster, site, total: null, ok: false };
  } catch {
    return { tenant, cluster, site, total: null, ok: false };
  }
}

async function discover(tenant: string): Promise<Probe | null> {
  // Try each (cluster, site) combo. Prefer hits with the highest total.
  const all: Probe[] = [];
  for (const cluster of CLUSTERS) {
    for (const site of SITES) {
      const r = await probe(tenant, cluster, site);
      if (r.ok && r.total && r.total > 0) all.push(r);
      // Polite pause
      await new Promise((r2) => setTimeout(r2, 150));
    }
  }
  if (all.length === 0) return null;
  // Pick the highest total
  all.sort((a, b) => (b.total ?? 0) - (a.total ?? 0));
  return all[0]!;
}

async function main() {
  // Read tenants from CLI args, or fall back to all Workday companies in DB that have wd_tenant set
  const cliTenants = process.argv.slice(2);

  let tenants: string[];
  if (cliTenants.length > 0) {
    tenants = cliTenants;
  } else {
    const rows = await db.select().from(companies);
    tenants = rows
      .filter((c) => c.atsKind === 'workday' && c.wdTenant)
      .map((c) => c.wdTenant as string);
  }

  console.log(`Probing ${tenants.length} tenants…\n`);
  for (const t of tenants) {
    const found = await discover(t);
    if (found) {
      console.log(
        `✓ ${t.padEnd(20)}  cluster=${found.cluster.padEnd(5)}  site=${found.site.padEnd(28)}  total=${found.total}`,
      );
      // Update the row if it exists
      await db
        .update(companies)
        .set({ wdCluster: found.cluster, wdSite: found.site })
        .where(eq(companies.wdTenant, t));
    } else {
      console.log(`✗ ${t.padEnd(20)}  no working (cluster, site) combo found`);
    }
  }
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
