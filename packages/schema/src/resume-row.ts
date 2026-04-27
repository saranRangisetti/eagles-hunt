import { z } from 'zod';
import { ResumeContent } from './resume';

export const TemplateId = z.enum(['modern', 'classic']);
export type TemplateId = z.infer<typeof TemplateId>;

export const Resume = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  title: z.string().min(1).max(120),
  template: TemplateId,
  content: ResumeContent,
  isDefault: z.boolean(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});
export type Resume = z.infer<typeof Resume>;

export const ResumeMetadata = Resume.omit({ content: true });
export type ResumeMetadata = z.infer<typeof ResumeMetadata>;

export const CreateResumeInput = z.object({
  title: z.string().min(1).max(120).optional(),
  template: TemplateId.optional(),
});
export type CreateResumeInput = z.infer<typeof CreateResumeInput>;

export const UpdateResumeInput = z.object({
  id: z.string().uuid(),
  title: z.string().min(1).max(120).optional(),
  template: TemplateId.optional(),
  content: ResumeContent.optional(),
});
export type UpdateResumeInput = z.infer<typeof UpdateResumeInput>;

export const DuplicateResumeInput = z.object({
  id: z.string().uuid(),
  newTitle: z.string().min(1).max(120),
});
export type DuplicateResumeInput = z.infer<typeof DuplicateResumeInput>;
