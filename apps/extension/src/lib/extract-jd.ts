const SELECTORS_BY_HOST: { test: (host: string) => boolean; selectors: string[] }[] = [
  {
    test: (h) => h.endsWith('greenhouse.io') || h.includes('boards-api.greenhouse.io'),
    selectors: ['#content', '.app-body #content', 'div[class*="app__body"]', 'main'],
  },
  {
    test: (h) => h === 'jobs.lever.co',
    selectors: [
      '.posting-page .section.page-centered',
      '.section-wrapper.posting-description',
      'main',
    ],
  },
  {
    test: (h) => h.endsWith('myworkdayjobs.com'),
    selectors: [
      '[data-automation-id="jobPostingDescription"]',
      '[data-automation-id="jobPostingPage"]',
      'main',
    ],
  },
];

export interface JdContext {
  text: string;
  title: string | null;
  company: string | null;
}

export function extractJd(): JdContext {
  const host = window.location.host;
  let text = '';

  for (const cfg of SELECTORS_BY_HOST) {
    if (!cfg.test(host)) continue;
    for (const sel of cfg.selectors) {
      const el = document.querySelector<HTMLElement>(sel);
      if (el && el.innerText.length > 200) {
        text = el.innerText;
        break;
      }
    }
    if (text) break;
  }

  // Fallback: largest text block on page
  if (!text) {
    const candidates = Array.from(
      document.querySelectorAll<HTMLElement>('main, article, [role="main"]'),
    );
    candidates.sort((a, b) => b.innerText.length - a.innerText.length);
    text = candidates[0]?.innerText ?? '';
  }

  const title =
    document.querySelector('h1')?.textContent?.trim() ||
    document.title.split(/\s[—|·-]\s/)[0]?.trim() ||
    null;

  // Company name — try common patterns; otherwise null
  let company: string | null = null;
  const ogSite = document.querySelector('meta[property="og:site_name"]')?.getAttribute('content');
  if (ogSite) company = ogSite;

  return { text: text.slice(0, 20_000), title, company };
}
