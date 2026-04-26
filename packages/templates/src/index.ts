import type { ResumeContent } from '@eh/schema';
import type { ComponentType } from 'react';
import { ClassicTemplate } from './classic';
import { ModernTemplate } from './modern';

export { ModernTemplate, ClassicTemplate };
export { formatDate, formatRange } from './format';

export type TemplateId = 'modern' | 'classic';

export const templates: Record<TemplateId, ComponentType<{ content: ResumeContent }>> = {
  modern: ModernTemplate,
  classic: ClassicTemplate,
};
