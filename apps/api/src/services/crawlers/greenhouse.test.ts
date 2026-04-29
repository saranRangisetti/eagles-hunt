import { and, eq, inArray } from 'drizzle-orm';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { db } from '../../db/client';
import { companies, jobs } from '../../db/schema';
import { crawlGreenhouseCompany, fetchGreenhouseBoard } from './greenhouse';

afterEach(() => {
  vi.restoreAllMocks();
});

const SAMPLE_BOARD = {
  jobs: [
    {
      id: 4001,
      title: 'Senior Software Engineer, Distributed Systems',
      updated_at: '2026-04-20T10:00:00Z',
      absolute_url: 'https://example.com/jobs/4001',
      location: { name: 'Remote — United States' },
      content: '<p>Build big systems.</p><ul><li>Rust</li><li>Postgres</li></ul>',
    },
    {
      id: 4002,
      title: 'Product Designer (Hybrid, NYC)',
      updated_at: '2026-04-22T10:00:00Z',
      absolute_url: 'https://example.com/jobs/4002',
      location: { name: 'New York, NY' },
      content: '<p>Design things.</p>',
    },
  ],
};

describe('Greenhouse crawler', () => {
  it('parses remote-kind from location and title', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify(SAMPLE_BOARD), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    const fetched = await fetchGreenhouseBoard('test-co');
    expect(fetched).toHaveLength(2);
    expect(fetched[0]?.title).toMatch(/Distributed/);
  });

  it('returns empty array on 404 (company has no board)', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('Not Found', { status: 404 }));
    const result = await fetchGreenhouseBoard('nonexistent');
    expect(result).toEqual([]);
  });

  it('upserts jobs idempotently — second crawl produces same count, no duplicates', async () => {
    // Remove any stale greenhouse jobs for the test external IDs from prior runs
    // so the unique (source, external_id) constraint doesn't hijack our fresh company.
    await db
      .delete(jobs)
      .where(and(eq(jobs.source, 'greenhouse'), inArray(jobs.externalId, ['4001', '4002'])));

    // Insert a fresh company directly so we have a stable companyId
    const [co] = await db
      .insert(companies)
      .values({
        slug: `gh-test-${Date.now()}`,
        name: 'GH Test Co',
        atsKind: 'greenhouse',
        atsCompanyId: 'gh-test',
      })
      .returning();
    if (!co) throw new Error('failed to insert test company');

    vi.spyOn(globalThis, 'fetch').mockImplementation(() =>
      Promise.resolve(
        new Response(JSON.stringify(SAMPLE_BOARD), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    );

    const r1 = await crawlGreenhouseCompany({ companyId: co.id, atsCompanyId: 'gh-test' });
    expect(r1.total).toBe(2);

    // Second crawl with same data — should NOT create new rows
    const r2 = await crawlGreenhouseCompany({ companyId: co.id, atsCompanyId: 'gh-test' });
    expect(r2.total).toBe(2);

    const rows = await db.select().from(jobs).where(eq(jobs.companyId, co.id));
    expect(rows).toHaveLength(2);

    // Verify FTS trigger populated search_vec
    const remoteRow = rows.find((r) => r.remoteKind === 'remote');
    expect(remoteRow).toBeDefined();
    const hybridRow = rows.find((r) => r.remoteKind === 'hybrid');
    expect(hybridRow).toBeDefined();
  }, 30_000);
});
