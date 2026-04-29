import type { ResumeContent } from '@eh/schema';

export interface FillResult {
  filled: number;
  skipped: string[];
}

export interface SiteAdapter {
  name: string;
  /** Returns true if the current page belongs to this ATS. */
  detect(): boolean;
  /** Attempts to fill the page's application form. Returns a count + list of skipped fields. */
  fill(content: ResumeContent): Promise<FillResult>;
}
