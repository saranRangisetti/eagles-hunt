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

describe('profile router', () => {
  it('get returns the auto-created profile', async () => {
    const id = randomUUID();
    const caller = await callerForUser(id);
    const profile = await caller.profile.get();
    expect(profile.userId).toBe(id);
    expect(profile.displayName).toBeNull();
  });

  it('update changes the display name', async () => {
    const id = randomUUID();
    const caller = await callerForUser(id);
    const updated = await caller.profile.update({ displayName: 'Ada' });
    expect(updated.displayName).toBe('Ada');
    const reread = await caller.profile.get();
    expect(reread.displayName).toBe('Ada');
  });
});
