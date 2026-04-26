import cors from '@fastify/cors';
import sensible from '@fastify/sensible';
import Fastify from 'fastify';
import { env } from './env.js';

async function main() {
  const app = Fastify({
    logger: {
      level: env.LOG_LEVEL,
      ...(env.NODE_ENV === 'development' && { transport: { target: 'pino-pretty' } }),
    },
  });

  await app.register(cors, { origin: true, credentials: true });
  await app.register(sensible);

  app.get('/health', async () => ({ ok: true, env: env.NODE_ENV }));

  await app.listen({ port: env.PORT, host: '0.0.0.0' });
  app.log.info(`API listening on :${env.PORT}`);
}

main().catch((err) => {
  console.error('Fatal startup error:', err);
  process.exit(1);
});
