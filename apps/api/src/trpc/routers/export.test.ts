import { randomUUID } from 'node:crypto';
import { afterAll, describe, expect, it } from 'vitest';
import { clientForUser } from '../../db/test-utils';
import { shutdownBrowser } from '../../services/pdf/browser';
import { appRouter } from '../router';
import { createCallerFactory } from '../trpc';

afterAll(async () => {
  await shutdownBrowser();
});

const createCaller = createCallerFactory(appRouter);

describe('export router', () => {
  it('generatePdf returns a signed URL', async () => {
    const id = randomUUID();
    await clientForUser(id);
    const caller = createCaller({ userId: id, email: `${id}@x.com`, reqId: 't' });
    const r = await caller.resume.create({ title: 'Export me' });
    const { downloadUrl } = await caller.export.generatePdf({ resumeId: r.id });
    expect(downloadUrl).toMatch(/^http/);
  }, 30_000);
});
