import { z } from 'zod';

export const TemplateId = z.enum(['modern', 'classic']);
export type TemplateId = z.infer<typeof TemplateId>;
