import { describe, expect, it } from 'vitest';
import { verifySupabaseJwt } from '../auth/jwt';
import { signTestJwt } from '../auth/jwt-test';

describe('JWT verification', () => {
  it('accepts a valid signed token', async () => {
    const token = await signTestJwt({ sub: 'user-123' });
    const claims = await verifySupabaseJwt(token);
    expect(claims.sub).toBe('user-123');
  });

  it('rejects a tampered token', async () => {
    const token = (await signTestJwt({ sub: 'user-123' })).replace(/.$/, 'x');
    await expect(verifySupabaseJwt(token)).rejects.toThrow();
  });

  it('rejects an expired token', async () => {
    const token = await signTestJwt({ sub: 'user-123', ttlSeconds: -10 });
    await expect(verifySupabaseJwt(token)).rejects.toThrow();
  });
});
