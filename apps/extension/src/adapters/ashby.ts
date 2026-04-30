import type { ResumeContent } from '@eh/schema';
import type { FillResult, SiteAdapter } from './types';
import { fillIfEmpty } from './util';

export const ashbyAdapter: SiteAdapter = {
  name: 'ashby',

  detect(): boolean {
    return (
      window.location.host.endsWith('.ashbyhq.com') || window.location.host === 'jobs.ashbyhq.com'
    );
  },

  async fill(content: ResumeContent): Promise<FillResult> {
    const c = content;
    const skipped: string[] = [];
    let filled = 0;

    const linkedin = c.contact.links.find((l) => l.url.toLowerCase().includes('linkedin.com'))?.url;

    const tries: { label: string; selectors: readonly string[]; value: string | undefined }[] = [
      {
        label: 'name',
        selectors: [
          'input[name="_systemfield_name"]',
          'input[name="name"]',
          'input[autocomplete="name"]',
        ],
        value: c.contact.fullName,
      },
      {
        label: 'email',
        selectors: ['input[name="_systemfield_email"]', 'input[type="email"]'],
        value: c.contact.email,
      },
      {
        label: 'phone',
        selectors: ['input[name="_systemfield_phone"]', 'input[type="tel"]'],
        value: c.contact.phone,
      },
      {
        label: 'location',
        selectors: ['input[name="_systemfield_location"]'],
        value: c.contact.location,
      },
      {
        label: 'linkedin',
        selectors: ['input[name*="linkedin" i]'],
        value: linkedin,
      },
    ];

    if (c.summary) {
      tries.push({
        label: 'cover_letter',
        selectors: ['textarea[name*="cover" i]', 'textarea[name*="why" i]'],
        value: c.summary,
      });
    }

    for (const t of tries) {
      const r = fillIfEmpty(t.selectors, t.value);
      if (r === 'filled') filled += 1;
      else if (r === 'skipped-already-filled') skipped.push(`${t.label} (already filled)`);
    }

    if (document.querySelector('input[type="file"][accept*="pdf" i]')) {
      skipped.push('resume file (must upload manually)');
    }

    return { filled, skipped };
  },
};
