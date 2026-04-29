import { z } from 'zod';
import { exportRouter } from './routers/export';
import { importRouter } from './routers/import';
import { jobRouter } from './routers/job';
import { profileRouter } from './routers/profile';
import { resumeRouter } from './routers/resume';
import { publicProcedure, router } from './trpc';

export const appRouter = router({
  profile: profileRouter,
  resume: resumeRouter,
  import: importRouter,
  export: exportRouter,
  job: jobRouter,
  ping: publicProcedure
    .input(z.object({ msg: z.string().optional() }).optional())
    .query(({ input }) => ({ pong: input?.msg ?? 'pong', at: Date.now() })),
});

export type AppRouter = typeof appRouter;
