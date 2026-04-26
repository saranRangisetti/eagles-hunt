import { z } from 'zod';

export const ImportJobStatus = z.enum(['pending', 'parsing', 'done', 'failed']);
export type ImportJobStatus = z.infer<typeof ImportJobStatus>;

export const SectionConfidence = z.enum(['parsed', 'partial', 'empty']);
export type SectionConfidence = z.infer<typeof SectionConfidence>;

export const ImportJobMetadata = z.object({
  confidence: z
    .object({
      contact: SectionConfidence,
      summary: SectionConfidence,
      experience: SectionConfidence,
      education: SectionConfidence,
      skills: SectionConfidence,
      projects: SectionConfidence,
      certifications: SectionConfidence,
    })
    .partial(),
  originalFilename: z.string().max(200).optional(),
});
export type ImportJobMetadata = z.infer<typeof ImportJobMetadata>;
