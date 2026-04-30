import type { ResumeContent } from '@eh/schema';
import type { FillResult, SiteAdapter } from './types';
import { fillIfEmpty } from './util';

export const smartrecruitersAdapter: SiteAdapter = {
  name: 'smartrecruiters',

  detect(): boolean {
    return window.location.host.endsWith('.smartrecruiters.com');
  },

  async fill(content: ResumeContent): Promise<FillResult> {
    const c = content;
    const skipped: string[] = [];
    let filled = 0;

    const parts = (c.contact.fullName ?? '').trim().split(/\s+/);
    const firstName = parts[0] ?? '';
    const lastName = parts.slice(1).join(' ');

    const linkedin = c.contact.links.find((l) => l.url.toLowerCase().includes('linkedin.com'))?.url;

    const tries: { label: string; selectors: readonly string[]; value: string | undefined }[] = [
      {
        label: 'firstName',
        selectors: ['#firstName', 'input[name="firstName"]', 'input[autocomplete="given-name"]'],
        value: firstName,
      },
      {
        label: 'lastName',
        selectors: ['#lastName', 'input[name="lastName"]', 'input[autocomplete="family-name"]'],
        value: lastName,
      },
      {
        label: 'email',
        selectors: ['#email', 'input[type="email"]'],
        value: c.contact.email,
      },
      {
        label: 'phoneNumber',
        selectors: ['#phoneNumber', 'input[type="tel"]'],
        value: c.contact.phone,
      },
      {
        label: 'location',
        selectors: ['#location', 'input[name="location"]'],
        value: c.contact.location,
      },
      {
        label: 'linkedin',
        selectors: ['input[name*="linkedin" i]'],
        value: linkedin,
      },
    ];

    for (const t of tries) {
      const r = fillIfEmpty(t.selectors, t.value);
      if (r === 'filled') filled += 1;
      else if (r === 'skipped-already-filled') skipped.push(`${t.label} (already filled)`);
    }

    if (document.querySelector('input[type="file"][name*="resume" i]')) {
      skipped.push('resume file (must upload manually)');
    }

    return { filled, skipped };
  },
};
