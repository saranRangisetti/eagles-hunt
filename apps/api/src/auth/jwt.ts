import { createRemoteJWKSet, jwtVerify } from 'jose';
import { env } from '../env.js';

const hs256Secret = new TextEncoder().encode(env.SUPABASE_JWT_SECRET);

// Lazily-initialised JWKS fetcher; reused across requests, auto-refreshes on key rotation.
let _jwks: ReturnType<typeof createRemoteJWKSet> | null = null;
function getJwks() {
  if (!_jwks) {
    _jwks = createRemoteJWKSet(new URL(`${env.SUPABASE_URL}/auth/v1/.well-known/jwks.json`));
  }
  return _jwks;
}

/** Decode just the JWT header without verifying the signature. */
function peekAlg(token: string): string {
  try {
    const headerB64 = token.split('.')[0] ?? '';
    const padded = headerB64 + '='.repeat((4 - (headerB64.length % 4)) % 4);
    const header = JSON.parse(Buffer.from(padded, 'base64url').toString('utf8')) as {
      alg?: string;
    };
    return header.alg ?? 'HS256';
  } catch {
    return 'HS256';
  }
}

export type VerifiedClaims = {
  sub: string;
  email?: string;
  exp: number;
};

export async function verifySupabaseJwt(token: string): Promise<VerifiedClaims> {
  const alg = peekAlg(token);

  const { payload } =
    alg === 'HS256'
      ? // Legacy symmetric JWT (Supabase CLI < 2.90)
        await jwtVerify(token, hs256Secret, { audience: 'authenticated' })
      : // Asymmetric JWT (ES256) — verify via JWKS endpoint
        await jwtVerify(token, getJwks(), { audience: 'authenticated' });

  if (typeof payload.sub !== 'string') throw new Error('Token missing sub');
  return {
    sub: payload.sub,
    exp: typeof payload.exp === 'number' ? payload.exp : 0,
    ...(typeof payload.email === 'string' && { email: payload.email }),
  };
}
