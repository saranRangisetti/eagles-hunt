import type { ResumeContent } from '@eh/schema';
import type { FillResult, SiteAdapter } from './types';
import { fillIfEmpty } from './util';

export const workdayAdapter: SiteAdapter = {
  name: 'workday',

  detect(): boolean {
    return window.location.host.endsWith('myworkdayjobs.com');
  },

  async fill(content: ResumeContent): Promise<FillResult> {
    const c = content;
    const skipped: string[] = [];
    let filled = 0;

    const parts = (c.contact.fullName ?? '').trim().split(/\s+/);
    const firstName = parts[0] ?? '';
    const lastName = parts.slice(1).join(' ') ?? '';

    const linkedin = c.contact.links.find((l) => l.url.toLowerCase().includes('linkedin.com'))?.url;

    const tries: { label: string; selectors: readonly string[]; value: string | undefined }[] = [
      {
        label: 'first_name',
        selectors: [
          'input[data-automation-id="legalNameSection_firstName"]',
          'input[data-automation-id*="firstName"]',
        ],
        value: firstName,
      },
      {
        label: 'last_name',
        selectors: [
          'input[data-automation-id="legalNameSection_lastName"]',
          'input[data-automation-id*="lastName"]',
        ],
        value: lastName,
      },
      {
        label: 'email',
        selectors: ['input[data-automation-id="email"]', 'input[type="email"]'],
        value: c.contact.email,
      },
      {
        label: 'phone',
        selectors: [
          'input[data-automation-id="phoneNumber"]',
          'input[data-automation-id*="phone" i]',
        ],
        value: c.contact.phone,
      },
      {
        label: 'address',
        selectors: ['input[data-automation-id="addressSection_addressLine1"]'],
        value: c.contact.location,
      },
      {
        label: 'linkedin',
        selectors: [
          'input[data-automation-id="linkedinUrl"]',
          'input[data-automation-id*="linkedin" i]',
        ],
        value: linkedin,
      },
    ];

    for (const t of tries) {
      const result = fillIfEmpty(t.selectors, t.value);
      if (result === 'filled') filled += 1;
      else if (result === 'skipped-already-filled') skipped.push(`${t.label} (already filled)`);
    }

    // Workday-specific: surface a hint that resume parsing on Workday's side
    // may overwrite manually-typed fields if user uploads a resume after autofill.
    if (document.querySelector('button[data-automation-id*="useMyLastApplication" i]')) {
      skipped.push(
        'Workday "use my last application" button detected — using it after autofill may overwrite your edits',
      );
    }

    if (document.querySelector('input[type="file"][data-automation-id*="resume" i]')) {
      skipped.push('resume file (must upload manually)');
    }

    return { filled, skipped };
  },
};
