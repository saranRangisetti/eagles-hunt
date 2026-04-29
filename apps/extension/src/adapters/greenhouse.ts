import type { ResumeContent } from '@eh/schema';
import type { FillResult, SiteAdapter } from './types';
import { fillIfEmpty } from './util';

/**
 * Greenhouse application forms render at:
 *   https://boards.greenhouse.io/<slug>/jobs/<id>
 *   https://job-boards.greenhouse.io/<slug>/jobs/<id>
 *   https://<custom>.greenhouse.io/...
 *
 * Common field IDs (legacy + new boards):
 *   #first_name, #last_name, #email, #phone
 *   #full_name (some custom themes)
 *   #linkedin (varies — also #urls or #urls_attributes)
 *   #cover_letter (textarea)
 *
 * Resume + cover-letter file inputs CANNOT be set programmatically (browser security).
 * We surface those as "skipped" so the user knows.
 */
export const greenhouseAdapter: SiteAdapter = {
  name: 'greenhouse',

  detect(): boolean {
    const host = window.location.host;
    if (host.endsWith('greenhouse.io')) return true;
    // Some companies embed Greenhouse iframes — detect via DOM markers
    const hasGhForm =
      document.querySelector('#application_form') !== null ||
      document.querySelector('form[action*="greenhouse"]') !== null;
    return hasGhForm;
  },

  async fill(content: ResumeContent): Promise<FillResult> {
    const c = content;
    const skipped: string[] = [];
    let filled = 0;

    // Split fullName into first/last for Greenhouse's separated inputs
    const parts = (c.contact.fullName ?? '').trim().split(/\s+/);
    const firstName = parts[0] ?? '';
    const lastName = parts.slice(1).join(' ') ?? '';

    const tries: { label: string; selectors: readonly string[]; value: string | undefined }[] = [
      {
        label: 'first_name',
        selectors: ['#first_name', 'input[name="first_name"]', 'input[autocomplete="given-name"]'],
        value: firstName,
      },
      {
        label: 'last_name',
        selectors: ['#last_name', 'input[name="last_name"]', 'input[autocomplete="family-name"]'],
        value: lastName,
      },
      {
        label: 'full_name',
        selectors: ['#full_name', 'input[name="full_name"]'],
        value: c.contact.fullName,
      },
      {
        label: 'email',
        selectors: ['#email', 'input[name="email"]', 'input[type="email"]'],
        value: c.contact.email,
      },
      {
        label: 'phone',
        selectors: [
          '#phone',
          'input[name="phone"]',
          'input[type="tel"]',
          'input[autocomplete="tel"]',
        ],
        value: c.contact.phone,
      },
      {
        label: 'location',
        selectors: ['#location', 'input[name="location"]', 'input[autocomplete="address-level2"]'],
        value: c.contact.location,
      },
    ];

    // LinkedIn — grab from links if user provided it
    const linkedin = c.contact.links.find((l) => l.url.toLowerCase().includes('linkedin.com'))?.url;
    tries.push({
      label: 'linkedin',
      selectors: ['#linkedin', 'input[name*="linkedin" i]', 'input[id*="linkedin" i]'],
      value: linkedin,
    });

    const github = c.contact.links.find((l) => l.url.toLowerCase().includes('github.com'))?.url;
    tries.push({
      label: 'github',
      selectors: ['#github', 'input[name*="github" i]', 'input[id*="github" i]'],
      value: github,
    });

    const website = c.contact.links.find(
      (l) =>
        !l.url.toLowerCase().includes('linkedin.com') &&
        !l.url.toLowerCase().includes('github.com'),
    )?.url;
    tries.push({
      label: 'website',
      selectors: ['#website', 'input[name*="website" i]', 'input[name*="portfolio" i]'],
      value: website,
    });

    // Cover letter — only fill if user has a summary; many forms have a textarea for this.
    if (c.summary) {
      tries.push({
        label: 'cover_letter',
        selectors: ['#cover_letter_text', 'textarea[name*="cover_letter" i]'],
        value: c.summary,
      });
    }

    for (const t of tries) {
      const result = fillIfEmpty(t.selectors, t.value);
      if (result === 'filled') filled += 1;
      else if (result === 'skipped-already-filled') skipped.push(`${t.label} (already filled)`);
      // 'skipped-not-found' — silent: most forms don't have every field
    }

    // Resume / cover letter file uploads — flag as needing manual action
    const resumeInput = document.querySelector('input[type="file"][name*="resume" i]');
    if (resumeInput) skipped.push('resume file (must upload manually)');

    return { filled, skipped };
  },
};
