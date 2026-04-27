import { type ImportJobMetadata, Resume } from '@eh/schema';
import { TRPCError } from '@trpc/server';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../../db/client';
import { importJobs, resumes } from '../../db/schema';
import { parseResumeBytes } from '../../services/parser';
import type { ParseResult } from '../../services/parser/types';
import { createSignedUploadUrl, downloadObject } from '../../services/storage';
import { importParseLimit } from '../rate-limit';
import { protectedProcedure, router } from '../trpc';

const ALLOWED_MIME = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

function safeFilename(name: string): string {
  return name.replace(/[^A-Za-z0-9._-]/g, '_').slice(0, 120);
}

export const importRouter = router({
  requestUploadUrl: protectedProcedure
    .input(
      z.object({
        filename: z.string().min(1).max(200),
        mimeType: z.string(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      if (!ALLOWED_MIME.has(input.mimeType)) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'Only PDF or DOCX accepted' });
      }
      const safe = safeFilename(input.filename);
      const objectId = crypto.randomUUID();
      const path = `${ctx.userId}/${objectId}-${safe}`;
      const { uploadUrl, token } = await createSignedUploadUrl('imports', path);

      const [job] = await db
        .insert(importJobs)
        .values({
          userId: ctx.userId,
          storagePath: path,
          status: 'pending',
          metadata: {
            originalFilename: input.filename,
            confidence: {},
          } satisfies ImportJobMetadata,
        })
        .returning();
      if (!job) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR' });

      return { uploadUrl, token, storagePath: path, jobId: job.id };
    }),

  parse: protectedProcedure
    .input(z.object({ storagePath: z.string().min(1), title: z.string().max(120).optional() }))
    .mutation(async ({ ctx, input }) => {
      await importParseLimit(ctx.userId);

      if (!input.storagePath.startsWith(`${ctx.userId}/`)) {
        throw new TRPCError({ code: 'FORBIDDEN' });
      }

      const [job] = await db
        .select()
        .from(importJobs)
        .where(eq(importJobs.storagePath, input.storagePath));
      if (!job || job.userId !== ctx.userId) {
        throw new TRPCError({ code: 'NOT_FOUND' });
      }

      await db.update(importJobs).set({ status: 'parsing' }).where(eq(importJobs.id, job.id));

      let bytes: Uint8Array;
      try {
        bytes = await downloadObject('imports', input.storagePath);
      } catch (err) {
        await db
          .update(importJobs)
          .set({ status: 'failed', error: (err as Error).message })
          .where(eq(importJobs.id, job.id));
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Uploaded file missing' });
      }

      const filename = job.metadata?.originalFilename ?? 'resume.pdf';
      let parsed: ParseResult;
      try {
        parsed = await parseResumeBytes(bytes, 'application/pdf', filename);
      } catch (err) {
        await db
          .update(importJobs)
          .set({ status: 'failed', error: (err as Error).message })
          .where(eq(importJobs.id, job.id));
        throw new TRPCError({ code: 'UNPROCESSABLE_CONTENT', message: (err as Error).message });
      }

      const [resumeRow] = await db
        .insert(resumes)
        .values({
          userId: ctx.userId,
          title: input.title ?? `Imported from ${filename}`,
          template: 'modern',
          content: parsed.content,
        })
        .returning();
      if (!resumeRow) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR' });

      await db
        .update(importJobs)
        .set({
          status: 'done',
          resumeId: resumeRow.id,
          metadata: {
            ...(job.metadata ?? {}),
            confidence: parsed.confidence as ImportJobMetadata['confidence'],
          },
        })
        .where(eq(importJobs.id, job.id));

      return Resume.parse({
        id: resumeRow.id,
        userId: resumeRow.userId,
        title: resumeRow.title,
        template: resumeRow.template,
        content: resumeRow.content,
        isDefault: resumeRow.isDefault,
        createdAt: resumeRow.createdAt.toISOString(),
        updatedAt: resumeRow.updatedAt.toISOString(),
      });
    }),
});
