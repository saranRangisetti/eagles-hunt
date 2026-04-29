import { eq } from 'drizzle-orm';
import { db } from '../../db/client';
import { companies, jobs } from '../../db/schema';
import { htmlToText, inferRemoteKind } from './util';

export interface LeverJob {
  id: string;
  text: string;
  hostedUrl: string;
  applyUrl?: string;
  categories?: {
    team?: string;
    location?: string;
    commitment?: string;
    department?: string;
    allLocations?: string[];
  };
  createdAt?: number;
  descriptionPlain?: string;
  description?: string;
  lists?: Array<{ text: string; content: string }>;
}

/**
 * Fetch a Lever-hosted company's public board.
 * URL: https://api.lever.co/v0/postings/<slug>?mode=json
 * Returns a flat array (not wrapped).
 */
export async function fetchLeverBoard(slug: string): Promise<LeverJob[]> {
  const url = `https://api.lever.co/v0/postings/${encodeURIComponent(slug)}?mode=json`;
  const res = await fetch(url, {
    headers: { Accept: 'application/json', 'User-Agent': 'eagles-hunt/0.1' },
  });
  if (res.status === 404) return [];
  if (!res.ok) {
    throw new Error(`Lever fetch failed for ${slug}: ${res.status} ${res.statusText}`);
  }
  return (await res.json()) as LeverJob[];
}

/** Build a plain-text description from Lever's structured fields. */
function buildDescription(job: LeverJob): string {
  const parts: string[] = [];
  if (job.descriptionPlain) parts.push(job.descriptionPlain.trim());
  else if (job.description) parts.push(htmlToText(job.description));

  for (const list of job.lists ?? []) {
    parts.push(`\n${list.text}\n${htmlToText(list.content)}`);
  }
  return parts.join('\n').trim();
}

function pickLocation(job: LeverJob): string | null {
  const cats = job.categories;
  if (!cats) return null;
  if (cats.allLocations && cats.allLocations.length > 0) {
    return cats.allLocations.join(' · ');
  }
  return cats.location?.trim() || null;
}

/** Crawl a single Lever-hosted company. Idempotent. */
export async function crawlLeverCompany(opts: {
  companyId: string;
  atsCompanyId: string;
}): Promise<{ inserted: number; updated: number; total: number }> {
  const fetched = await fetchLeverBoard(opts.atsCompanyId);
  let inserted = 0;
  let updated = 0;

  for (const j of fetched) {
    const externalId = j.id;
    const description = buildDescription(j);
    const location = pickLocation(j);
    const title = j.text.trim();

    const result = await db
      .insert(jobs)
      .values({
        companyId: opts.companyId,
        source: 'lever',
        externalId,
        title,
        location,
        remoteKind: inferRemoteKind(location, title),
        description,
        sourceUrl: j.hostedUrl,
        rawPayload: j as unknown as Record<string, unknown>,
        postedAt: j.createdAt ? new Date(j.createdAt) : null,
        fetchedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [jobs.source, jobs.externalId],
        set: {
          title,
          location,
          remoteKind: inferRemoteKind(location, title),
          description,
          sourceUrl: j.hostedUrl,
          rawPayload: j as unknown as Record<string, unknown>,
          postedAt: j.createdAt ? new Date(j.createdAt) : null,
          fetchedAt: new Date(),
        },
      })
      .returning({ id: jobs.id });

    if (result.length === 1) inserted += 1;
    else updated += 1;
  }

  await db
    .update(companies)
    .set({ lastCrawledAt: new Date() })
    .where(eq(companies.id, opts.companyId));

  return { inserted, updated, total: fetched.length };
}
