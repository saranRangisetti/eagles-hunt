import puppeteer, { type Browser } from 'puppeteer';

let browser: Browser | null = null;
let renderCount = 0;
const RECYCLE_AT = 200;

async function launch(): Promise<Browser> {
  return puppeteer.launch({
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--font-render-hinting=none',
    ],
  });
}

export async function getBrowser(): Promise<Browser> {
  if (browser && renderCount < RECYCLE_AT) return browser;
  if (browser)
    await browser.close().catch(() => {
      /* ignore */
    });
  browser = await launch();
  renderCount = 0;
  return browser;
}

export function noteRender() {
  renderCount += 1;
}

export async function shutdownBrowser() {
  if (browser) {
    await browser.close().catch(() => {
      /* ignore */
    });
    browser = null;
  }
}
