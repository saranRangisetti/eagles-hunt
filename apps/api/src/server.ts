import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import sensible from '@fastify/sensible';
import * as Sentry from '@sentry/node';
import { fastifyTRPCPlugin } from '@trpc/server/adapters/fastify';
import Fastify from 'fastify';
import { env } from './env.js';
import { createContext } from './trpc/context.js';
import { appRouter } from './trpc/router.js';

if (env.SENTRY_DSN) {
  Sentry.init({
    dsn: env.SENTRY_DSN,
    environment: env.NODE_ENV,
    tracesSampleRate: 0.1,
  });
}

async function main() {
  const logger: { level: typeof env.LOG_LEVEL; transport?: { target: string } } = {
    level: env.LOG_LEVEL,
  };
  if (env.NODE_ENV === 'development') logger.transport = { target: 'pino-pretty' };

  const app = Fastify({
    logger,
    bodyLimit: 6 * 1024 * 1024,
    genReqId: () => crypto.randomUUID(),
  });

  await app.register(cors, { origin: true, credentials: true });
  await app.register(sensible);
  await app.register(rateLimit, {
    max: 60,
    timeWindow: '1 minute',
  });

  app.get('/health', async () => ({ ok: true, env: env.NODE_ENV }));

  await app.register(fastifyTRPCPlugin, {
    prefix: '/trpc',
    trpcOptions: {
      router: appRouter,
      createContext,
      onError({
        path,
        error,
        ctx,
      }: {
        path: string | undefined;
        error: Error;
        ctx: { reqId: string; userId: string | null; email: string | null } | undefined;
      }) {
        app.log.error(
          {
            err: error,
            path,
            reqId: ctx?.reqId,
            userId: ctx?.userId,
          },
          'tRPC error',
        );
        if (env.SENTRY_DSN) {
          Sentry.captureException(error, { tags: { path }, extra: { reqId: ctx?.reqId } });
        }
      },
    },
  });

  await app.listen({ port: env.PORT, host: '0.0.0.0' });
  app.log.info(`API listening on :${env.PORT}`);
}

main().catch((err) => {
  console.error('Fatal startup error:', err);
  process.exit(1);
});
