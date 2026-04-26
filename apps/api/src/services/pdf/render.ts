import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { ResumeContent } from '@eh/schema';
import { type TemplateId, templates } from '@eh/templates';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { getBrowser, noteRender } from './browser';

const cssPath = resolve(process.cwd(), 'node_modules/@eh/templates/dist/templates.css');
let cachedCss: string | null = null;
function loadCss(): string {
  if (cachedCss) return cachedCss;
  cachedCss = readFileSync(cssPath, 'utf-8');
  return cachedCss;
}

export async function renderResumeToPdf(opts: {
  template: TemplateId;
  content: ResumeContent;
}): Promise<Uint8Array> {
  const Template = templates[opts.template];
  if (!Template) throw new Error(`Unknown template: ${opts.template}`);

  const body = renderToStaticMarkup(createElement(Template, { content: opts.content }));
  const html = `<!DOCTYPE html><html><head>
    <meta charset="utf-8" />
    <style>${loadCss()}</style>
  </head><body>${body}</body></html>`;

  const browser = await getBrowser();
  const page = await browser.newPage();
  try {
    page.setDefaultTimeout(15_000);
    await page.setContent(html, { waitUntil: 'networkidle0' });
    const pdf = await page.pdf({
      format: 'Letter',
      printBackground: true,
      margin: { top: '0.5in', bottom: '0.5in', left: '0.6in', right: '0.6in' },
    });
    return new Uint8Array(pdf);
  } finally {
    await page.close().catch(() => {
      /* ignore */
    });
    noteRender();
  }
}
