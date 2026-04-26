import { jwtVerify } from 'jose';
import { env } from '../env.js';

const secret = new TextEncoder().encode(env.SUPABASE_JWT_SECRET);

export type VerifiedClaims = {
  sub: string;
  email?: string;
  exp: number;
};

export async function verifySupabaseJwt(token: string): Promise<VerifiedClaims> {
  const { payload } = await jwtVerify(token, secret, {
    audience: 'authenticated',
  });
  if (typeof payload.sub !== 'string') throw new Error('Token missing sub');
  return {
    sub: payload.sub,
    exp: typeof payload.exp === 'number' ? payload.exp : 0,
    ...(typeof payload.email === 'string' && { email: payload.email }),
  };
}
