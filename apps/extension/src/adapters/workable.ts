import type { ResumeContent } from '@eh/schema';
import type { FillResult, SiteAdapter } from './types';
import { fillIfEmpty } from './util';

export const workableAdapter: SiteAdapter = {
  name: 'workable',

  detect(): boolean {
    return (
      window.location.host === 'apply.workable.com' ||
      window.location.host.endsWith('.workable.com')
    );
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
        label: 'firstname',
        selectors: ['input[name="firstname"]', 'input[autocomplete="given-name"]'],
        value: firstName,
      },
      {
        label: 'lastname',
        selectors: ['input[name="lastname"]', 'input[autocomplete="family-name"]'],
        value: lastName,
      },
      {
        label: 'email',
        selectors: ['input[name="email"]', 'input[type="email"]'],
        value: c.contact.email,
      },
      {
        label: 'phone',
        selectors: ['input[name="phone"]', 'input[type="tel"]'],
        value: c.contact.phone,
      },
      {
        label: 'address',
        selectors: ['input[name="address"]'],
        value: c.contact.location,
      },
      {
        label: 'linkedin',
        selectors: ['input[name="profile_linkedin_url"]', 'input[name*="linkedin" i]'],
        value: linkedin,
      },
    ];

    if (c.summary) {
      tries.push({
        label: 'cover_letter',
        selectors: ['textarea[name="cover_letter"]', 'textarea[name*="cover" i]'],
        value: c.summary,
      });
    }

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
