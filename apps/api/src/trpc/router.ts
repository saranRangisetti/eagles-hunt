import { z } from 'zod';
import { exportRouter } from './routers/export';
import { publicProcedure, router } from './trpc';

export const appRouter = router({
  export: exportRouter,
  ping: publicProcedure
    .input(z.object({ msg: z.string().optional() }).optional())
    .query(({ input }) => ({ pong: input?.msg ?? 'pong', at: Date.now() })),
});

export type AppRouter = typeof appRouter;
