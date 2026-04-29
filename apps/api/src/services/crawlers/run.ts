import { db } from '../../db/client';
import { companies } from '../../db/schema';
import { crawlAdzuna, isAdzunaConfigured } from './adzuna';
import { crawlGreenhouseCompany } from './greenhouse';
import { crawlLeverCompany } from './lever';
import { crawlWorkdayCompany } from './workday';

interface CrawlSummary {
  greenhouse: { companies: number; jobs: number; errors: string[] };
  lever: { companies: number; jobs: number; errors: string[] };
  workday: { companies: number; jobs: number; errors: string[] };
  adzuna: { jobs: number; companies: number };
}

/**
 * Orchestrator: iterate every company in the DB and crawl its ATS.
 * Errors per-company are collected, not thrown — one bad slug shouldn't kill the whole run.
 */
export async function runAllCrawlers(
  opts: { greenhouse?: boolean; lever?: boolean; workday?: boolean; adzuna?: boolean } = {},
): Promise<CrawlSummary> {
  const doGreenhouse = opts.greenhouse ?? true;
  const doLever = opts.lever ?? true;
  const doWorkday = opts.workday ?? true;
  const doAdzuna = opts.adzuna ?? true;

  const summary: CrawlSummary = {
    greenhouse: { companies: 0, jobs: 0, errors: [] },
    lever: { companies: 0, jobs: 0, errors: [] },
    workday: { companies: 0, jobs: 0, errors: [] },
    adzuna: { jobs: 0, companies: 0 },
  };

  const allCompanies = await db.select().from(companies);

  for (const co of allCompanies) {
    try {
      if (co.atsKind === 'greenhouse' && doGreenhouse) {
        if (!co.atsCompanyId) continue;
        const r = await crawlGreenhouseCompany({
          companyId: co.id,
          atsCompanyId: co.atsCompanyId,
        });
        summary.greenhouse.companies += 1;
        summary.greenhouse.jobs += r.total;
      } else if (co.atsKind === 'lever' && doLever) {
        if (!co.atsCompanyId) continue;
        const r = await crawlLeverCompany({
          companyId: co.id,
          atsCompanyId: co.atsCompanyId,
        });
        summary.lever.companies += 1;
        summary.lever.jobs += r.total;
      } else if (co.atsKind === 'workday' && doWorkday) {
        if (co.wdTenant && co.wdCluster && co.wdSite) {
          const r = await crawlWorkdayCompany({
            companyId: co.id,
            tenant: co.wdTenant,
            cluster: co.wdCluster,
            site: co.wdSite,
            skipDetails: true, // Phase 1: fast pass without per-job detail fetches
          });
          summary.workday.companies += 1;
          summary.workday.jobs += r.fetched;
        }
      }
    } catch (err) {
      const msg = `${co.slug}: ${(err as Error).message}`;
      if (co.atsKind === 'greenhouse') summary.greenhouse.errors.push(msg);
      else if (co.atsKind === 'lever') summary.lever.errors.push(msg);
      else if (co.atsKind === 'workday') summary.workday.errors.push(msg);
    }
  }

  if (doAdzuna && isAdzunaConfigured()) {
    try {
      const r = await crawlAdzuna();
      summary.adzuna = { jobs: r.total, companies: r.companies };
    } catch {
      // Adzuna failures are non-fatal; continue.
    }
  }

  return summary;
}
