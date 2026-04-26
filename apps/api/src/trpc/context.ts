import type { CreateFastifyContextOptions } from '@trpc/server/adapters/fastify';
import { verifySupabaseJwt } from '../auth/jwt.js';

export interface Context {
  userId: string | null;
  email: string | null;
  reqId: string;
}

export async function createContext({ req }: CreateFastifyContextOptions): Promise<Context> {
  const reqId = (req.id as string) ?? 'unknown';
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) {
    return { userId: null, email: null, reqId };
  }

  const token = auth.slice('Bearer '.length).trim();
  try {
    const claims = await verifySupabaseJwt(token);
    return { userId: claims.sub, email: claims.email ?? null, reqId };
  } catch {
    return { userId: null, email: null, reqId };
  }
}
