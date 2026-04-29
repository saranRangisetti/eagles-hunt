import type { ResumeContent } from '@eh/schema';
import type { FillResult, SiteAdapter } from './types';
import { fillIfEmpty } from './util';

export const leverAdapter: SiteAdapter = {
  name: 'lever',

  detect(): boolean {
    if (window.location.host === 'jobs.lever.co') return true;
    // Some companies embed Lever forms; check DOM markers
    return document.querySelector('form[action*="lever.co"]') !== null;
  },

  async fill(content: ResumeContent): Promise<FillResult> {
    const c = content;
    const skipped: string[] = [];
    let filled = 0;

    const linkedin = c.contact.links.find((l) => l.url.toLowerCase().includes('linkedin.com'))?.url;
    const github = c.contact.links.find((l) => l.url.toLowerCase().includes('github.com'))?.url;
    const other = c.contact.links.find(
      (l) =>
        !l.url.toLowerCase().includes('linkedin.com') &&
        !l.url.toLowerCase().includes('github.com'),
    )?.url;

    const tries: { label: string; selectors: readonly string[]; value: string | undefined }[] = [
      {
        label: 'name',
        selectors: ['input[name="name"]', 'input[autocomplete="name"]'],
        value: c.contact.fullName,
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
      { label: 'location', selectors: ['input[name="location"]'], value: c.contact.location },
      {
        label: 'linkedin',
        selectors: ['input[name="urls[LinkedIn]"]', 'input[name*="linkedin" i]'],
        value: linkedin,
      },
      {
        label: 'github',
        selectors: ['input[name="urls[GitHub]"]', 'input[name*="github" i]'],
        value: github,
      },
      {
        label: 'website',
        selectors: ['input[name="urls[Other]"]', 'input[name="urls[Portfolio]"]'],
        value: other,
      },
    ];

    // Current company — best guess from latest experience entry
    const currentJob = c.experience.find((e) => e.endDate === null) ?? c.experience[0];
    if (currentJob?.company) {
      tries.push({
        label: 'org',
        selectors: ['input[name="org"]', 'input[name*="company" i]'],
        value: currentJob.company,
      });
    }

    if (c.summary) {
      tries.push({
        label: 'comments',
        selectors: ['textarea[name="comments"]', 'textarea[name*="cover" i]'],
        value: c.summary,
      });
    }

    for (const t of tries) {
      const result = fillIfEmpty(t.selectors, t.value);
      if (result === 'filled') filled += 1;
      else if (result === 'skipped-already-filled') skipped.push(`${t.label} (already filled)`);
    }

    if (document.querySelector('input[type="file"][name*="resume" i]')) {
      skipped.push('resume file (must upload manually)');
    }

    return { filled, skipped };
  },
};
