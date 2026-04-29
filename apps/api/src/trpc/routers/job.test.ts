import { randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';
import { db } from '../../db/client';
import { companies, jobs } from '../../db/schema';
import { clientForUser } from '../../db/test-utils';
import { appRouter } from '../router';
import { createCallerFactory } from '../trpc';

const createCaller = createCallerFactory(appRouter);

async function callerForUser(userId: string) {
  await clientForUser(userId);
  return createCaller({ userId, email: `${userId}@x.com`, reqId: 't' });
}

async function ensureSeedJobs(): Promise<{ jobIds: string[]; companyId: string }> {
  // Reuse the Stripe seed company from JB.1 + insert two synthetic jobs
  const [stripe] = await db.select().from(companies).where(eq(companies.slug, 'stripe'));
  if (!stripe) throw new Error('stripe seed company missing');

  const inserted = await db
    .insert(jobs)
    .values([
      {
        companyId: stripe.id,
        source: 'greenhouse',
        externalId: `test-${Date.now()}-react`,
        title: 'Senior React Engineer',
        location: 'San Francisco, CA',
        remoteKind: 'hybrid',
        description: 'We need someone with TypeScript and React experience.',
        sourceUrl: 'https://example.com/react',
        postedAt: new Date(),
      },
      {
        companyId: stripe.id,
        source: 'greenhouse',
        externalId: `test-${Date.now()}-rust`,
        title: 'Senior Rust Engineer',
        location: 'Remote',
        remoteKind: 'remote',
        description: 'Distributed systems work in Rust.',
        sourceUrl: 'https://example.com/rust',
        postedAt: new Date(),
      },
    ])
    .returning({ id: jobs.id });

  return {
    jobIds: inserted.map((r) => r.id),
    companyId: stripe.id,
  };
}

describe('job router', () => {
  it('search returns results filtered by full-text query', async () => {
    const id = randomUUID();
    const caller = await callerForUser(id);
    const { jobIds } = await ensureSeedJobs();

    const r = await caller.job.search({ q: 'react typescript', cursor: 0, limit: 20 });
    const titles = r.items.map((i) => i.title);
    expect(titles.some((t) => t.match(/React/))).toBe(true);
    expect(jobIds).toBeDefined();
  });

  it('search filters by remoteKind', async () => {
    const id = randomUUID();
    const caller = await callerForUser(id);
    await ensureSeedJobs();

    const r = await caller.job.search({ remoteKind: ['remote'], cursor: 0, limit: 50 });
    expect(r.items.every((i) => i.remoteKind === 'remote')).toBe(true);
  });

  it('save → getById shows userStatus', async () => {
    const id = randomUUID();
    const caller = await callerForUser(id);
    const { jobIds } = await ensureSeedJobs();
    const jobId = jobIds[0]!;

    await caller.job.save({ jobId, status: 'saved' });
    const detail = await caller.job.getById({ id: jobId });
    expect(detail.userStatus).toBe('saved');
  });

  it('updateStatus to applied sets appliedAt', async () => {
    const id = randomUUID();
    const caller = await callerForUser(id);
    const { jobIds } = await ensureSeedJobs();
    const jobId = jobIds[0]!;

    await caller.job.save({ jobId, status: 'saved' });
    const updated = await caller.job.updateStatus({ jobId, status: 'applied' });
    expect(updated.status).toBe('applied');
    expect(updated.appliedAt).toBeTruthy();
  });

  it("myJobs returns only the calling user's saved jobs", async () => {
    const aId = randomUUID();
    const bId = randomUUID();
    const aCaller = await callerForUser(aId);
    const bCaller = await callerForUser(bId);
    const { jobIds } = await ensureSeedJobs();

    await aCaller.job.save({ jobId: jobIds[0]!, status: 'saved' });
    await bCaller.job.save({ jobId: jobIds[1]!, status: 'applied' });

    const aSeen = await aCaller.job.myJobs();
    const bSeen = await bCaller.job.myJobs();

    expect(aSeen.find((j) => j.id === jobIds[0]!)).toBeDefined();
    expect(aSeen.find((j) => j.id === jobIds[1]!)).toBeUndefined(); // RLS isolation

    expect(bSeen.find((j) => j.id === jobIds[1]!)).toBeDefined();
    expect(bSeen.find((j) => j.id === jobIds[0]!)).toBeUndefined();
  });
});
