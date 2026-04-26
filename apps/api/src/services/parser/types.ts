import type { ResumeContent, SectionConfidence } from '@eh/schema';

export interface ParseResult {
  content: ResumeContent;
  confidence: Record<string, SectionConfidence>;
}

export type SectionKind =
  | 'summary'
  | 'experience'
  | 'education'
  | 'skills'
  | 'projects'
  | 'certifications';

export interface ExtractedText {
  rawText: string;
  lines: string[];
}
