import {
  CreateResumeInput,
  DuplicateResumeInput,
  Resume,
  ResumeMetadata,
  UpdateResumeInput,
  emptyResumeContent,
} from '@eh/schema';
import { TRPCError } from '@trpc/server';
import { and, desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../../db/client';
import { resumes } from '../../db/schema';
import { protectedProcedure, router } from '../trpc';

function rowToResume(row: typeof resumes.$inferSelect) {
  return Resume.parse({
    id: row.id,
    userId: row.userId,
    title: row.title,
    template: row.template,
    content: row.content,
    isDefault: row.isDefault,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  });
}

const rowToMetadata = (row: typeof resumes.$inferSelect) =>
  ResumeMetadata.parse({
    id: row.id,
    userId: row.userId,
    title: row.title,
    template: row.template,
    isDefault: row.isDefault,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  });

export const resumeRouter = router({
  list: protectedProcedure.query(async ({ ctx }) => {
    const rows = await db
      .select()
      .from(resumes)
      .where(eq(resumes.userId, ctx.userId))
      .orderBy(desc(resumes.updatedAt));
    return rows.map(rowToMetadata);
  }),

  getById: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const [row] = await db
        .select()
        .from(resumes)
        .where(and(eq(resumes.id, input.id), eq(resumes.userId, ctx.userId)));
      if (!row) throw new TRPCError({ code: 'NOT_FOUND' });
      return rowToResume(row);
    }),

  create: protectedProcedure.input(CreateResumeInput).mutation(async ({ ctx, input }) => {
    const [row] = await db
      .insert(resumes)
      .values({
        userId: ctx.userId,
        title: input.title ?? 'Untitled Resume',
        template: input.template ?? 'modern',
        content: emptyResumeContent(),
      })
      .returning();
    if (!row) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR' });
    return rowToResume(row);
  }),

  update: protectedProcedure.input(UpdateResumeInput).mutation(async ({ ctx, input }) => {
    const updates: Partial<typeof resumes.$inferInsert> = {};
    if (input.title !== undefined) updates.title = input.title;
    if (input.template !== undefined) updates.template = input.template;
    if (input.content !== undefined) updates.content = input.content;

    const [row] = await db
      .update(resumes)
      .set(updates)
      .where(and(eq(resumes.id, input.id), eq(resumes.userId, ctx.userId)))
      .returning();
    if (!row) throw new TRPCError({ code: 'NOT_FOUND' });
    return rowToResume(row);
  }),

  delete: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const result = await db
        .delete(resumes)
        .where(and(eq(resumes.id, input.id), eq(resumes.userId, ctx.userId)))
        .returning({ id: resumes.id });
      if (result.length === 0) throw new TRPCError({ code: 'NOT_FOUND' });
      return { ok: true };
    }),

  duplicate: protectedProcedure.input(DuplicateResumeInput).mutation(async ({ ctx, input }) => {
    const [src] = await db
      .select()
      .from(resumes)
      .where(and(eq(resumes.id, input.id), eq(resumes.userId, ctx.userId)));
    if (!src) throw new TRPCError({ code: 'NOT_FOUND' });

    const [copy] = await db
      .insert(resumes)
      .values({
        userId: ctx.userId,
        title: input.newTitle,
        template: src.template,
        content: src.content,
        isDefault: false,
      })
      .returning();
    if (!copy) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR' });
    return rowToResume(copy);
  }),

  setDefault: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const result = await db.transaction(async (tx) => {
        await tx.update(resumes).set({ isDefault: false }).where(eq(resumes.userId, ctx.userId));
        const [row] = await tx
          .update(resumes)
          .set({ isDefault: true })
          .where(and(eq(resumes.id, input.id), eq(resumes.userId, ctx.userId)))
          .returning();
        return row;
      });
      if (!result) throw new TRPCError({ code: 'NOT_FOUND' });
      return rowToResume(result);
    }),
});
