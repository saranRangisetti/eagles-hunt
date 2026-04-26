import { TemplateId } from '@eh/schema';
import { TRPCError } from '@trpc/server';
import { and, eq } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../../db/client';
import { resumes } from '../../db/schema';
import { renderResumeToPdf } from '../../services/pdf/render';
import { createSignedDownloadUrl, uploadObject } from '../../services/storage';
import { exportPdfLimit } from '../rate-limit';
import { protectedProcedure, router } from '../trpc';

export const exportRouter = router({
  generatePdf: protectedProcedure
    .input(z.object({ resumeId: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      await exportPdfLimit(ctx.userId);

      const [row] = await db
        .select()
        .from(resumes)
        .where(and(eq(resumes.id, input.resumeId), eq(resumes.userId, ctx.userId)));
      if (!row) throw new TRPCError({ code: 'NOT_FOUND' });

      const template = TemplateId.parse(row.template);
      const pdf = await renderResumeToPdf({ template, content: row.content });

      const path = `${ctx.userId}/${row.id}-${Date.now()}.pdf`;
      await uploadObject('exports', path, pdf, 'application/pdf');
      const downloadUrl = await createSignedDownloadUrl('exports', path, 5 * 60);
      return { downloadUrl };
    }),
});
