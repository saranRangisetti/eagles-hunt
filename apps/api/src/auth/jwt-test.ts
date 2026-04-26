import { SignJWT } from 'jose';
import { env } from '../env.js';

const secret = new TextEncoder().encode(env.SUPABASE_JWT_SECRET);

export async function signTestJwt(opts: {
  sub: string;
  email?: string;
  ttlSeconds?: number;
}): Promise<string> {
  const ttl = opts.ttlSeconds ?? 3600;
  const jwt = new SignJWT({ email: opts.email ?? `${opts.sub}@example.com` })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(opts.sub)
    .setAudience('authenticated')
    .setIssuedAt()
    .setExpirationTime(`${ttl}s`);
  return jwt.sign(secret);
}
