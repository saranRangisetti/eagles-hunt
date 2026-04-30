import type { ManifestV3Export } from '@crxjs/vite-plugin';

export const manifest: ManifestV3Export = {
  manifest_version: 3,
  name: 'Eagles Hunt — Auto Apply',
  version: '0.1.0',
  description: 'Auto-fill job applications using your saved Eagles Hunt resume.',
  action: {
    default_popup: 'src/popup/index.html',
    default_title: 'Eagles Hunt',
  },
  background: {
    service_worker: 'src/background/index.ts',
    type: 'module',
  },
  content_scripts: [
    {
      // Site adapters — fill forms on these domains
      matches: [
        'https://boards.greenhouse.io/*',
        'https://job-boards.greenhouse.io/*',
        'https://*.greenhouse.io/*',
        'https://jobs.lever.co/*',
        'https://*.myworkdayjobs.com/*',
        'https://apply.workable.com/*',
        'https://*.workable.com/*',
        'https://*.bamboohr.com/*',
        'https://*.icims.com/*',
        'https://jobs.ashbyhq.com/*',
        'https://*.ashbyhq.com/*',
        'https://*.smartrecruiters.com/*',
      ],
      js: ['src/content/index.ts'],
      run_at: 'document_idle',
    },
    {
      // Web bridge — read auth session from the Eagles Hunt web app
      matches: ['http://localhost:5173/*', 'https://eagles-hunt.vercel.app/*'],
      js: ['src/web-bridge/index.ts'],
      run_at: 'document_idle',
    },
  ],
  permissions: ['storage', 'activeTab', 'scripting'],
  host_permissions: [
    'http://localhost:5173/*',
    'http://localhost:4000/*',
    'https://eagles-hunt.vercel.app/*',
    'https://boards.greenhouse.io/*',
    'https://job-boards.greenhouse.io/*',
    'https://jobs.lever.co/*',
    'https://*.myworkdayjobs.com/*',
    'https://apply.workable.com/*',
    'https://*.workable.com/*',
    'https://*.bamboohr.com/*',
    'https://*.icims.com/*',
    'https://jobs.ashbyhq.com/*',
    'https://*.ashbyhq.com/*',
    'https://*.smartrecruiters.com/*',
  ],
  icons: {
    16: 'icons/icon-16.png',
    48: 'icons/icon-48.png',
    128: 'icons/icon-128.png',
  },
};
