import { randomUUID } from 'node:crypto';
import { emptyResumeContent } from '@eh/schema';
import { afterEach, describe, expect, it } from 'vitest';
import { clientForUser } from './test-utils.js';

const created: string[] = [];

afterEach(() => {
  created.length = 0;
});

describe('RLS', () => {
  it('user A cannot read user B resumes', async () => {
    const aId = randomUUID();
    const bId = randomUUID();
    const a = await clientForUser(aId);
    const b = await clientForUser(bId);

    const { data: bResume, error: insertErr } = await b
      .from('resumes')
      .insert({
        user_id: bId,
        title: 'B resume',
        template: 'modern',
        content: emptyResumeContent(),
      })
      .select()
      .single();

    expect(insertErr).toBeNull();
    expect(bResume).toBeTruthy();

    if (!bResume) throw new Error('bResume insert returned null');

    const { data: aSeesB } = await a
      .from('resumes')
      .select('*')
      .eq('id', bResume.id as string);
    expect(aSeesB).toEqual([]);
  });

  it('user A cannot insert a resume owned by user B', async () => {
    const aId = randomUUID();
    const bId = randomUUID();
    const a = await clientForUser(aId);
    await clientForUser(bId);

    const { error } = await a.from('resumes').insert({
      user_id: bId,
      title: 'spoof',
      template: 'modern',
      content: emptyResumeContent(),
    });

    expect(error).not.toBeNull();
  });

  it('a new auth user automatically gets a profile row', async () => {
    const id = randomUUID();
    const c = await clientForUser(id);
    const { data } = await c.from('profiles').select('*').eq('user_id', id);
    expect(data).toHaveLength(1);
  });
});
