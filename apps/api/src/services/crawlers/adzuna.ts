import { eq } from 'drizzle-orm';
import { db } from '../../db/client';
import { companies, jobs } from '../../db/schema';
import { env } from '../../env';
import { htmlToText, inferRemoteKind } from './util';

interface AdzunaResult {
  id: string;
  title: string;
  description: string;
  redirect_url: string;
  created: string; // ISO date
  company?: { display_name?: string };
  location?: { display_name?: string };
}

interface AdzunaResponse {
  results: AdzunaResult[];
  count: number;
}

interface AdzunaSearchOpts {
  country?: string; // 'us', 'gb', etc.
  what?: string; // keyword query
  resultsPerPage?: number;
  pages?: number; // how many pages to fetch
}

/** Returns null if Adzuna isn't configured (env vars missing). */
export function isAdzunaConfigured(): boolean {
  return Boolean(env.ADZUNA_APP_ID && env.ADZUNA_APP_KEY);
}

export async function fetchAdzunaPage(opts: {
  country: string;
  page: number;
  what?: string;
  resultsPerPage: number;
}): Promise<AdzunaResponse> {
  if (!isAdzunaConfigured()) {
    throw new Error('Adzuna not configured: set ADZUNA_APP_ID and ADZUNA_APP_KEY');
  }
  const params = new URLSearchParams({
    // biome-ignore lint/style/noNonNullAssertion: guarded by isAdzunaConfigured() above
    app_id: env.ADZUNA_APP_ID as string,
    // biome-ignore lint/style/noNonNullAssertion: guarded by isAdzunaConfigured() above
    app_key: env.ADZUNA_APP_KEY as string,
    results_per_page: String(opts.resultsPerPage),
    'content-type': 'application/json',
  });
  if (opts.what) params.set('what', opts.what);

  const url = `https://api.adzuna.com/v1/api/jobs/${encodeURIComponent(opts.country)}/search/${opts.page}?${params}`;
  const res = await fetch(url, {
    headers: { Accept: 'application/json', 'User-Agent': 'eagles-hunt/0.1' },
  });
  if (!res.ok) {
    throw new Error(`Adzuna fetch failed: ${res.status} ${res.statusText}`);
  }
  return (await res.json()) as AdzunaResponse;
}

/**
 * Crawl Adzuna for a default search (broad: software, design, product roles).
 * Adzuna returns jobs from many companies — we group by company.display_name and
 * upsert a synthetic Adzuna company per name.
 */
export async function crawlAdzuna(opts: AdzunaSearchOpts = {}): Promise<{
  total: number;
  companies: number;
}> {
  if (!isAdzunaConfigured()) {
    return { total: 0, companies: 0 };
  }

  const country = opts.country ?? 'us';
  const what = opts.what ?? 'software engineer';
  const resultsPerPage = opts.resultsPerPage ?? 50;
  const pages = opts.pages ?? 2;

  const companyCache = new Map<string, string>(); // name -> company.id
  let total = 0;

  for (let page = 1; page <= pages; page++) {
    const body = await fetchAdzunaPage({ country, page, what, resultsPerPage });
    for (const r of body.results) {
      const companyName = r.company?.display_name?.trim();
      if (!companyName) continue;

      let companyId = companyCache.get(companyName);
      if (!companyId) {
        const slug = `adzuna-${companyName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .slice(0, 60)}`;
        const [existing] = await db
          .select({ id: companies.id })
          .from(companies)
          .where(eq(companies.slug, slug));
        if (existing) {
          companyId = existing.id;
        } else {
          const [inserted] = await db
            .insert(companies)
            .values({
              slug,
              name: companyName,
              atsKind: 'adzuna',
              atsCompanyId: null,
              website: null,
            })
            .returning({ id: companies.id });
          companyId = inserted!.id;
        }
        companyCache.set(companyName, companyId);
      }

      const description = htmlToText(r.description);
      const location = r.location?.display_name?.trim() || null;
      const title = r.title.trim();

      await db
        .insert(jobs)
        .values({
          companyId,
          source: 'adzuna',
          externalId: r.id,
          title,
          location,
          remoteKind: inferRemoteKind(location, title),
          description,
          sourceUrl: r.redirect_url,
          rawPayload: r as unknown as Record<string, unknown>,
          postedAt: r.created ? new Date(r.created) : null,
          fetchedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: [jobs.source, jobs.externalId],
          set: {
            title,
            location,
            remoteKind: inferRemoteKind(location, title),
            description,
            sourceUrl: r.redirect_url,
            rawPayload: r as unknown as Record<string, unknown>,
            postedAt: r.created ? new Date(r.created) : null,
            fetchedAt: new Date(),
          },
        });
      total += 1;
    }
  }

  return { total, companies: companyCache.size };
}
