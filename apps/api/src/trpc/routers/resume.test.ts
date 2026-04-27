import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { clientForUser } from '../../db/test-utils';
import { appRouter } from '../router';
import { createCallerFactory } from '../trpc';

const createCaller = createCallerFactory(appRouter);

async function callerForUser(userId: string) {
  await clientForUser(userId);
  return createCaller({ userId, email: `${userId}@example.com`, reqId: 'test' });
}

describe('resume router', () => {
  it('create + getById + list', async () => {
    const id = randomUUID();
    const caller = await callerForUser(id);
    const r = await caller.resume.create({ title: 'My Resume' });
    expect(r.title).toBe('My Resume');
    const got = await caller.resume.getById({ id: r.id });
    expect(got.id).toBe(r.id);
    const list = await caller.resume.list();
    expect(list.find((x) => x.id === r.id)).toBeDefined();
  });

  it('update changes content', async () => {
    const id = randomUUID();
    const caller = await callerForUser(id);
    const r = await caller.resume.create({});
    const updated = await caller.resume.update({
      id: r.id,
      title: 'Renamed',
      content: { ...r.content, summary: 'Test summary.' },
    });
    expect(updated.title).toBe('Renamed');
    expect(updated.content.summary).toBe('Test summary.');
  });

  it('delete removes the row', async () => {
    const id = randomUUID();
    const caller = await callerForUser(id);
    const r = await caller.resume.create({});
    await caller.resume.delete({ id: r.id });
    await expect(caller.resume.getById({ id: r.id })).rejects.toThrow(/NOT_FOUND/);
  });

  it('duplicate creates an independent copy', async () => {
    const id = randomUUID();
    const caller = await callerForUser(id);
    const r = await caller.resume.create({ title: 'Original' });
    const copy = await caller.resume.duplicate({ id: r.id, newTitle: 'Copy' });
    expect(copy.id).not.toBe(r.id);
    expect(copy.title).toBe('Copy');
    expect(copy.template).toBe(r.template);
  });

  it('setDefault clears prior default', async () => {
    const id = randomUUID();
    const caller = await callerForUser(id);
    const a = await caller.resume.create({ title: 'A' });
    const b = await caller.resume.create({ title: 'B' });
    await caller.resume.setDefault({ id: a.id });
    await caller.resume.setDefault({ id: b.id });
    const list = await caller.resume.list();
    const defaults = list.filter((x) => x.isDefault);
    expect(defaults).toHaveLength(1);
    expect(defaults[0]?.id).toBe(b.id);
  });

  it('user A cannot read user B resume', async () => {
    const aId = randomUUID();
    const bId = randomUUID();
    const a = await callerForUser(aId);
    const b = await callerForUser(bId);
    const bResume = await b.resume.create({ title: 'B' });
    await expect(a.resume.getById({ id: bResume.id })).rejects.toThrow(/NOT_FOUND/);
  });
});
