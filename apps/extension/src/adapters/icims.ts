import type { ResumeContent } from '@eh/schema';
import type { FillResult, SiteAdapter } from './types';
import { fillIfEmpty } from './util';

export const icimsAdapter: SiteAdapter = {
  name: 'icims',

  detect(): boolean {
    return window.location.host.endsWith('.icims.com');
  },

  async fill(content: ResumeContent): Promise<FillResult> {
    const c = content;
    const skipped: string[] = [];
    let filled = 0;

    const parts = (c.contact.fullName ?? '').trim().split(/\s+/);
    const firstName = parts[0] ?? '';
    const lastName = parts.slice(1).join(' ');

    const tries: { label: string; selectors: readonly string[]; value: string | undefined }[] = [
      {
        label: 'firstname',
        selectors: ['#firstname', 'input[name="firstname"]', 'input[autocomplete="given-name"]'],
        value: firstName,
      },
      {
        label: 'lastname',
        selectors: ['#lastname', 'input[name="lastname"]', 'input[autocomplete="family-name"]'],
        value: lastName,
      },
      {
        label: 'email',
        selectors: ['#email', 'input[name="email"]', 'input[type="email"]'],
        value: c.contact.email,
      },
      {
        label: 'phonenumber',
        selectors: ['#phonenumber', 'input[name="phonenumber"]', 'input[type="tel"]'],
        value: c.contact.phone,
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
