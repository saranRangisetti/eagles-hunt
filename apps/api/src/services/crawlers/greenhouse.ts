import { eq } from 'drizzle-orm';
import { db } from '../../db/client';
import { companies, jobs } from '../../db/schema';
import { htmlToText, inferRemoteKind } from './util';

export interface GreenhouseJob {
  id: number;
  title: string;
  updated_at: string;
  absolute_url: string;
  location?: { name?: string };
  content?: string;
}

export interface GreenhouseBoardResponse {
  jobs: GreenhouseJob[];
  meta?: { total?: number };
}

/**
 * Fetch a Greenhouse company's public board.
 * URL: https://boards-api.greenhouse.io/v1/boards/<slug>/jobs?content=true
 */
export async function fetchGreenhouseBoard(slug: string): Promise<GreenhouseJob[]> {
  const url = `https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(slug)}/jobs?content=true`;
  const res = await fetch(url, {
    headers: { Accept: 'application/json', 'User-Agent': 'eagles-hunt/0.1' },
  });
  if (res.status === 404) return [];
  if (!res.ok) {
    throw new Error(`Greenhouse fetch failed for ${slug}: ${res.status} ${res.statusText}`);
  }
  const body = (await res.json()) as GreenhouseBoardResponse;
  return body.jobs ?? [];
}

/**
 * Crawl a single Greenhouse-hosted company. Idempotent — uses
 * (source, external_id) UNIQUE constraint to upsert.
 */
export async function crawlGreenhouseCompany(opts: {
  companyId: string;
  atsCompanyId: string;
}): Promise<{ inserted: number; updated: number; total: number }> {
  const fetched = await fetchGreenhouseBoard(opts.atsCompanyId);
  let inserted = 0;
  let updated = 0;

  for (const j of fetched) {
    const externalId = String(j.id);
    const description = htmlToText(j.content);
    const location = j.location?.name?.trim() || null;

    const result = await db
      .insert(jobs)
      .values({
        companyId: opts.companyId,
        source: 'greenhouse',
        externalId,
        title: j.title.trim(),
        location,
        remoteKind: inferRemoteKind(location, j.title),
        description,
        sourceUrl: j.absolute_url,
        rawPayload: j as unknown as Record<string, unknown>,
        postedAt: j.updated_at ? new Date(j.updated_at) : null,
        fetchedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [jobs.source, jobs.externalId],
        set: {
          title: j.title.trim(),
          location,
          remoteKind: inferRemoteKind(location, j.title),
          description,
          sourceUrl: j.absolute_url,
          rawPayload: j as unknown as Record<string, unknown>,
          postedAt: j.updated_at ? new Date(j.updated_at) : null,
          fetchedAt: new Date(),
        },
      })
      .returning({ id: jobs.id });

    // Drizzle's `onConflictDoUpdate` doesn't tell us "was it inserted vs updated"
    // without an extra query. For now count all results as `total`; we can split
    // later via `xmax = 0` SQL trick if it matters.
    if (result.length === 1) inserted += 1;
    else updated += 1;
  }

  // Mark the company as crawled
  await db
    .update(companies)
    .set({ lastCrawledAt: new Date() })
    .where(eq(companies.id, opts.companyId));

  return { inserted, updated, total: fetched.length };
}
