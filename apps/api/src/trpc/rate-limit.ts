import { TRPCError } from '@trpc/server';

const buckets = new Map<string, { count: number; resetAt: number }>();

export function rateLimitedTrpcMiddleware(opts: { key: string; max: number; windowMs: number }) {
  return async (userId: string) => {
    const now = Date.now();
    const k = `${opts.key}:${userId}`;
    const b = buckets.get(k);
    if (!b || b.resetAt < now) {
      buckets.set(k, { count: 1, resetAt: now + opts.windowMs });
      return;
    }
    b.count += 1;
    if (b.count > opts.max) {
      const retryMs = b.resetAt - now;
      throw new TRPCError({
        code: 'TOO_MANY_REQUESTS',
        message: `Try again in ${Math.ceil(retryMs / 1000)}s`,
      });
    }
  };
}

export const importParseLimit = rateLimitedTrpcMiddleware({
  key: 'import.parse',
  max: 10,
  windowMs: 60 * 60 * 1000,
});

export const exportPdfLimit = rateLimitedTrpcMiddleware({
  key: 'export.generatePdf',
  max: 30,
  windowMs: 60 * 60 * 1000,
});
