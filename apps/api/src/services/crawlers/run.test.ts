import { afterEach, describe, expect, it, vi } from 'vitest';
import { runAllCrawlers } from './run';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('runAllCrawlers', () => {
  it('continues past per-company errors and returns a summary', async () => {
    // Mock fetch so every Greenhouse/Lever call returns 404.
    // Adzuna will be skipped because env vars aren't set.
    vi.spyOn(globalThis, 'fetch').mockImplementation(() =>
      Promise.resolve(new Response('Not Found', { status: 404 })),
    );

    const summary = await runAllCrawlers();
    expect(summary.greenhouse.errors).toEqual([]); // 404 returns empty array, not error
    expect(summary.lever.errors).toEqual([]);
    expect(summary.greenhouse.companies + summary.lever.companies).toBeGreaterThan(0);
    expect(summary.adzuna.jobs).toBe(0);
  }, 60_000);
});
