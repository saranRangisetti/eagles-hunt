import { Profile, UpdateProfileInput } from '@eh/schema';
import { TRPCError } from '@trpc/server';
import { eq } from 'drizzle-orm';
import { db } from '../../db/client';
import { profiles } from '../../db/schema';
import { protectedProcedure, router } from '../trpc';

function rowToProfile(row: typeof profiles.$inferSelect) {
  return Profile.parse({
    userId: row.userId,
    displayName: row.displayName,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  });
}

export const profileRouter = router({
  get: protectedProcedure.query(async ({ ctx }) => {
    const [row] = await db.select().from(profiles).where(eq(profiles.userId, ctx.userId));
    if (!row) throw new TRPCError({ code: 'NOT_FOUND' });
    return rowToProfile(row);
  }),

  update: protectedProcedure.input(UpdateProfileInput).mutation(async ({ ctx, input }) => {
    const [row] = await db
      .update(profiles)
      .set({ displayName: input.displayName })
      .where(eq(profiles.userId, ctx.userId))
      .returning();
    if (!row) throw new TRPCError({ code: 'NOT_FOUND' });
    return rowToProfile(row);
  }),
});
