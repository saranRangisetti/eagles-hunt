import {
  JobDetail,
  JobListItem,
  SaveJobInput,
  SearchJobsInput,
  UpdateUserJobInput,
  UserJob,
  UserJobStatus,
} from '@eh/schema';
import { TRPCError } from '@trpc/server';
import { and, desc, eq, gte, inArray, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../../db/client';
import { companies, jobs, userJobs } from '../../db/schema';
import { protectedProcedure, router } from '../trpc';

export const jobRouter = router({
  search: protectedProcedure.input(SearchJobsInput).query(async ({ ctx, input }) => {
    const conditions: ReturnType<typeof eq>[] = [];

    if (input.remoteKind && input.remoteKind.length > 0) {
      conditions.push(inArray(jobs.remoteKind, input.remoteKind));
    }
    if (input.companyIds && input.companyIds.length > 0) {
      conditions.push(inArray(jobs.companyId, input.companyIds));
    }
    if (input.postedWithinDays) {
      const cutoff = new Date(Date.now() - input.postedWithinDays * 24 * 60 * 60 * 1000);
      conditions.push(gte(jobs.postedAt, cutoff));
    }

    // Full-text search via plainto_tsquery (safer than to_tsquery for user input)
    const tsquery = input.q?.trim() ? sql`plainto_tsquery('english', ${input.q})` : null;
    if (tsquery) {
      conditions.push(sql`${jobs.searchVec} @@ ${tsquery}`);
    }

    const orderClause = tsquery
      ? sql`ts_rank(${jobs.searchVec}, ${tsquery}) DESC, ${jobs.postedAt} DESC NULLS LAST`
      : sql`${jobs.postedAt} DESC NULLS LAST`;

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const rows = await db
      .select({
        id: jobs.id,
        title: jobs.title,
        location: jobs.location,
        remoteKind: jobs.remoteKind,
        postedAt: jobs.postedAt,
        source: jobs.source,
        sourceUrl: jobs.sourceUrl,
        companyId: companies.id,
        companyName: companies.name,
        companySlug: companies.slug,
        userStatus: userJobs.status,
      })
      .from(jobs)
      .innerJoin(companies, eq(companies.id, jobs.companyId))
      .leftJoin(userJobs, and(eq(userJobs.jobId, jobs.id), eq(userJobs.userId, ctx.userId)))
      .where(whereClause)
      .orderBy(orderClause)
      .limit(input.limit)
      .offset(input.cursor);

    const items = rows.map((r) =>
      JobListItem.parse({
        id: r.id,
        title: r.title,
        company: { id: r.companyId, name: r.companyName, slug: r.companySlug },
        location: r.location,
        remoteKind: r.remoteKind,
        postedAt: r.postedAt?.toISOString() ?? null,
        source: r.source,
        sourceUrl: r.sourceUrl,
        userStatus: r.userStatus ?? null,
      }),
    );

    const nextCursor = rows.length === input.limit ? input.cursor + input.limit : null;
    return { items, nextCursor };
  }),

  getById: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const [row] = await db
        .select({
          id: jobs.id,
          title: jobs.title,
          location: jobs.location,
          remoteKind: jobs.remoteKind,
          description: jobs.description,
          postedAt: jobs.postedAt,
          source: jobs.source,
          sourceUrl: jobs.sourceUrl,
          externalId: jobs.externalId,
          fetchedAt: jobs.fetchedAt,
          companyId: companies.id,
          companyName: companies.name,
          companySlug: companies.slug,
          userStatus: userJobs.status,
        })
        .from(jobs)
        .innerJoin(companies, eq(companies.id, jobs.companyId))
        .leftJoin(userJobs, and(eq(userJobs.jobId, jobs.id), eq(userJobs.userId, ctx.userId)))
        .where(eq(jobs.id, input.id));

      if (!row) throw new TRPCError({ code: 'NOT_FOUND' });

      return JobDetail.parse({
        id: row.id,
        title: row.title,
        company: { id: row.companyId, name: row.companyName, slug: row.companySlug },
        location: row.location,
        remoteKind: row.remoteKind,
        description: row.description,
        postedAt: row.postedAt?.toISOString() ?? null,
        source: row.source,
        sourceUrl: row.sourceUrl,
        externalId: row.externalId,
        fetchedAt: row.fetchedAt.toISOString(),
        userStatus: row.userStatus ?? null,
      });
    }),

  save: protectedProcedure.input(SaveJobInput).mutation(async ({ ctx, input }) => {
    const [row] = await db
      .insert(userJobs)
      .values({
        userId: ctx.userId,
        jobId: input.jobId,
        status: input.status,
        appliedAt: input.status === 'applied' ? new Date() : null,
      })
      .onConflictDoUpdate({
        target: [userJobs.userId, userJobs.jobId],
        set: {
          status: input.status,
          appliedAt: input.status === 'applied' ? new Date() : null,
        },
      })
      .returning();
    if (!row) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR' });
    return UserJob.parse({
      id: row.id,
      userId: row.userId,
      jobId: row.jobId,
      status: row.status,
      notes: row.notes,
      appliedAt: row.appliedAt?.toISOString() ?? null,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    });
  }),

  updateStatus: protectedProcedure.input(UpdateUserJobInput).mutation(async ({ ctx, input }) => {
    const setValues: Partial<typeof userJobs.$inferInsert> = {
      status: input.status,
    };
    if (input.notes !== undefined) setValues.notes = input.notes;
    if (input.status === 'applied') setValues.appliedAt = new Date();

    const [row] = await db
      .update(userJobs)
      .set(setValues)
      .where(and(eq(userJobs.userId, ctx.userId), eq(userJobs.jobId, input.jobId)))
      .returning();
    if (!row) throw new TRPCError({ code: 'NOT_FOUND' });
    return UserJob.parse({
      id: row.id,
      userId: row.userId,
      jobId: row.jobId,
      status: row.status,
      notes: row.notes,
      appliedAt: row.appliedAt?.toISOString() ?? null,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    });
  }),

  myJobs: protectedProcedure
    .input(z.object({ status: UserJobStatus.optional() }).optional())
    .query(async ({ ctx, input }) => {
      const conditions = [eq(userJobs.userId, ctx.userId)];
      if (input?.status) conditions.push(eq(userJobs.status, input.status));

      const rows = await db
        .select({
          id: jobs.id,
          title: jobs.title,
          location: jobs.location,
          remoteKind: jobs.remoteKind,
          postedAt: jobs.postedAt,
          source: jobs.source,
          sourceUrl: jobs.sourceUrl,
          companyId: companies.id,
          companyName: companies.name,
          companySlug: companies.slug,
          userStatus: userJobs.status,
          updatedAt: userJobs.updatedAt,
        })
        .from(userJobs)
        .innerJoin(jobs, eq(jobs.id, userJobs.jobId))
        .innerJoin(companies, eq(companies.id, jobs.companyId))
        .where(and(...conditions))
        .orderBy(desc(userJobs.updatedAt));

      return rows.map((r) =>
        JobListItem.parse({
          id: r.id,
          title: r.title,
          company: { id: r.companyId, name: r.companyName, slug: r.companySlug },
          location: r.location,
          remoteKind: r.remoteKind,
          postedAt: r.postedAt?.toISOString() ?? null,
          source: r.source,
          sourceUrl: r.sourceUrl,
          userStatus: r.userStatus,
        }),
      );
    }),

  remove: protectedProcedure
    .input(z.object({ jobId: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      await db
        .delete(userJobs)
        .where(and(eq(userJobs.userId, ctx.userId), eq(userJobs.jobId, input.jobId)));
      return { ok: true };
    }),
});
