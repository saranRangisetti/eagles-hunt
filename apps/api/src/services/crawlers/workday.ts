import { eq } from 'drizzle-orm';
import { db } from '../../db/client';
import { companies, jobs } from '../../db/schema';
import { htmlToText, inferRemoteKind } from './util';

interface WorkdayJobPosting {
  title: string;
  externalPath: string; // e.g., "/External/job/Cupertino/Software-Engineer_REQ-12345"
  locationsText?: string;
  postedOn?: string;
  bulletFields?: string[];
}

interface WorkdayListResponse {
  total: number;
  jobPostings: WorkdayJobPosting[];
}

interface WorkdayJobDetail {
  jobPostingInfo?: {
    description?: string;
    jobReqId?: string;
    title?: string;
    location?: string;
    postedOn?: string;
    externalUrl?: string;
  };
}

const PAGE_SIZE = 20;
const MAX_PAGES = 50; // safety cap: 1000 jobs per company per crawl

/**
 * Fetch a single page of Workday postings via the CXS list endpoint.
 */
async function fetchWorkdayPage(opts: {
  tenant: string;
  cluster: string;
  site: string;
  offset: number;
}): Promise<WorkdayListResponse> {
  const url = `https://${opts.tenant}.${opts.cluster}.myworkdayjobs.com/wday/cxs/${opts.tenant}/${opts.site}/jobs`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'User-Agent': 'eagles-hunt/0.1 (contact: noreply@example.com)',
    },
    body: JSON.stringify({
      appliedFacets: {},
      limit: PAGE_SIZE,
      offset: opts.offset,
      searchText: '',
    }),
  });
  if (res.status === 429) {
    // Honor backoff hint if present
    const retryAfter = Number(res.headers.get('Retry-After') ?? 5);
    await new Promise((r) => setTimeout(r, retryAfter * 1000));
    return fetchWorkdayPage(opts);
  }
  if (!res.ok) {
    throw new Error(
      `Workday list failed for ${opts.tenant}/${opts.site}: ${res.status} ${res.statusText}`,
    );
  }
  return (await res.json()) as WorkdayListResponse;
}

/**
 * Fetch a single job's detail (description) via the CXS detail endpoint.
 * externalPath looks like "/External/job/Cupertino/Software-Engineer_REQ-12345"
 */
async function fetchWorkdayDetail(opts: {
  tenant: string;
  cluster: string;
  site: string;
  externalPath: string;
}): Promise<WorkdayJobDetail | null> {
  // Detail endpoint URL: replace /<site> with /wday/cxs/<tenant>/<site>/job/<...>
  // The externalPath already starts with `/<site>/job/...`, so we strip the leading /<site>
  // and the path becomes the suffix after /jobs/.
  // Actual canonical: GET /wday/cxs/<tenant>/<site>/job/<rest>
  const path = opts.externalPath.replace(`/${opts.site}/job/`, '/job/');
  const url = `https://${opts.tenant}.${opts.cluster}.myworkdayjobs.com/wday/cxs/${opts.tenant}/${opts.site}${path}`;
  const res = await fetch(url, {
    method: 'GET',
    headers: { Accept: 'application/json', 'User-Agent': 'eagles-hunt/0.1' },
  });
  if (!res.ok) return null;
  return (await res.json()) as WorkdayJobDetail;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

interface CrawlOpts {
  companyId: string;
  tenant: string;
  cluster: string;
  site: string;
  /** Skip per-job description fetches (fast pass; postings get listed but `description` stays null). */
  skipDetails?: boolean;
}

/**
 * Crawl a Workday-hosted company. Paginates through all listings,
 * optionally fetches per-job details, upserts into jobs table.
 */
export async function crawlWorkdayCompany(opts: CrawlOpts): Promise<{
  total: number;
  fetched: number;
  errors: number;
}> {
  let total = 0;
  let fetched = 0;
  let errors = 0;
  const seenExternalIds = new Set<string>();

  for (let page = 0; page < MAX_PAGES; page++) {
    const offset = page * PAGE_SIZE;
    let body: WorkdayListResponse;
    try {
      body = await fetchWorkdayPage({
        tenant: opts.tenant,
        cluster: opts.cluster,
        site: opts.site,
        offset,
      });
    } catch (err) {
      errors += 1;
      console.warn(`[workday] ${opts.tenant} page ${page} failed:`, (err as Error).message);
      break;
    }

    if (page === 0) total = body.total;

    if (!body.jobPostings || body.jobPostings.length === 0) break;

    for (const j of body.jobPostings) {
      // Workday's stable job ID lives in the externalPath suffix like REQ-12345
      const externalId = j.externalPath.split('_').pop() || j.externalPath;
      if (seenExternalIds.has(externalId)) continue;
      seenExternalIds.add(externalId);

      const sourceUrl = `https://${opts.tenant}.${opts.cluster}.myworkdayjobs.com${j.externalPath}`;
      const location = j.locationsText?.trim() || null;
      const title = j.title.trim();
      let description: string | null = null;

      if (!opts.skipDetails) {
        try {
          const detail = await fetchWorkdayDetail({
            tenant: opts.tenant,
            cluster: opts.cluster,
            site: opts.site,
            externalPath: j.externalPath,
          });
          if (detail?.jobPostingInfo?.description) {
            description = htmlToText(detail.jobPostingInfo.description);
          }
        } catch {
          // Detail fetch failure is non-fatal — leave description null
        }
        // Polite rate limit: ~2 req/sec
        await sleep(500);
      }

      try {
        await db
          .insert(jobs)
          .values({
            companyId: opts.companyId,
            source: 'workday',
            externalId,
            title,
            location,
            remoteKind: inferRemoteKind(location, title),
            description,
            sourceUrl,
            rawPayload: j as unknown as Record<string, unknown>,
            postedAt: j.postedOn ? parseRelativePostedOn(j.postedOn) : null,
            fetchedAt: new Date(),
          })
          .onConflictDoUpdate({
            target: [jobs.source, jobs.externalId],
            set: {
              title,
              location,
              remoteKind: inferRemoteKind(location, title),
              description,
              sourceUrl,
              rawPayload: j as unknown as Record<string, unknown>,
              postedAt: j.postedOn ? parseRelativePostedOn(j.postedOn) : null,
              fetchedAt: new Date(),
            },
          });
        fetched += 1;
      } catch (err) {
        errors += 1;
        console.warn(`[workday] upsert failed for ${externalId}:`, (err as Error).message);
      }
    }

    // Stop early if we've fetched everything
    if (offset + body.jobPostings.length >= total) break;

    // Polite pause between pages
    await sleep(1000);
  }

  await db
    .update(companies)
    .set({ lastCrawledAt: new Date() })
    .where(eq(companies.id, opts.companyId));

  return { total, fetched, errors };
}

/**
 * Workday's `postedOn` is human-readable text like "Posted Yesterday", "Posted 3 Days Ago",
 * "Posted Today". Convert to an approximate Date.
 */
function parseRelativePostedOn(s: string): Date | null {
  const lower = s.toLowerCase();
  if (lower.includes('today')) return new Date();
  if (lower.includes('yesterday')) {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return d;
  }
  const m = lower.match(/posted\s+(\d+)\s+\+?\s*days?\s+ago/);
  if (m?.[1]) {
    const days = Number(m[1]);
    const d = new Date();
    d.setDate(d.getDate() - days);
    return d;
  }
  const m30 = lower.match(/posted\s+30\+\s+days?\s+ago/);
  if (m30) {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d;
  }
  return null;
}
