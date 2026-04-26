import { z } from 'zod';
import { protectedProcedure, publicProcedure, router } from './trpc.js';

export const appRouter = router({
  whoami: protectedProcedure.query(({ ctx }) => ({
    userId: ctx.userId,
    email: ctx.email,
  })),
  ping: publicProcedure
    .input(z.object({ msg: z.string().optional() }).optional())
    .query(({ input }) => ({ pong: input?.msg ?? 'pong', at: Date.now() })),
});

export type AppRouter = typeof appRouter;
