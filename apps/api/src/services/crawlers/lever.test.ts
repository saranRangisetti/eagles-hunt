import { and, eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { db } from '../../db/client';
import { companies, jobs } from '../../db/schema';
import { crawlLeverCompany, fetchLeverBoard } from './lever';

afterEach(() => {
  vi.restoreAllMocks();
});

const SAMPLE_BOARD: unknown[] = [
  {
    id: 'lever-001',
    text: 'Senior iOS Engineer',
    hostedUrl: 'https://jobs.lever.co/test/lever-001',
    categories: {
      team: 'Mobile',
      location: 'Remote — Worldwide',
      commitment: 'Full-time',
    },
    createdAt: 1740000000000,
    descriptionPlain: 'Build mobile apps. Swift expertise required.',
    lists: [{ text: 'Requirements', content: '<ul><li>Swift</li><li>5+ years</li></ul>' }],
  },
  {
    id: 'lever-002',
    text: 'Designer',
    hostedUrl: 'https://jobs.lever.co/test/lever-002',
    categories: {
      team: 'Design',
      allLocations: ['New York, NY', 'Remote (US)'],
      commitment: 'Full-time',
    },
    createdAt: 1740100000000,
    description: '<p>Design our product.</p>',
  },
];

beforeEach(async () => {
  // Clear stale rows from prior runs
  await db.delete(jobs).where(and(eq(jobs.source, 'lever'), eq(jobs.externalId, 'lever-001')));
  await db.delete(jobs).where(and(eq(jobs.source, 'lever'), eq(jobs.externalId, 'lever-002')));
});

describe('Lever crawler', () => {
  it('fetches and parses the Lever board response', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(() =>
      Promise.resolve(
        new Response(JSON.stringify(SAMPLE_BOARD), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    );

    const fetched = await fetchLeverBoard('test-co');
    expect(fetched).toHaveLength(2);
    expect(fetched[0]?.text).toMatch(/iOS/);
  });

  it('returns empty array on 404', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(() =>
      Promise.resolve(new Response('', { status: 404 })),
    );
    expect(await fetchLeverBoard('nonexistent')).toEqual([]);
  });

  it('upserts idempotently and merges allLocations', async () => {
    const [co] = await db
      .insert(companies)
      .values({
        slug: `lever-test-${Date.now()}`,
        name: 'Lever Test Co',
        atsKind: 'lever',
        atsCompanyId: 'lever-test',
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

    const r1 = await crawlLeverCompany({ companyId: co.id, atsCompanyId: 'lever-test' });
    expect(r1.total).toBe(2);

    // Idempotent: re-run yields same totals, no duplicate rows
    const r2 = await crawlLeverCompany({ companyId: co.id, atsCompanyId: 'lever-test' });
    expect(r2.total).toBe(2);

    const rows = await db.select().from(jobs).where(eq(jobs.companyId, co.id));
    expect(rows).toHaveLength(2);

    const remote = rows.find((r) => r.externalId === 'lever-001');
    expect(remote?.remoteKind).toBe('remote');

    const merged = rows.find((r) => r.externalId === 'lever-002');
    expect(merged?.location).toMatch(/New York/);
    expect(merged?.location).toMatch(/Remote/);
  }, 30_000);
});
