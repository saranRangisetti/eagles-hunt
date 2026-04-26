import { emptyResumeContent } from '@eh/schema';
import { afterAll, describe, expect, it } from 'vitest';
import { shutdownBrowser } from './browser';
import { renderResumeToPdf } from './render';

afterAll(async () => {
  await shutdownBrowser();
});

describe('renderResumeToPdf', () => {
  it('renders a valid PDF starting with %PDF-', async () => {
    const pdf = await renderResumeToPdf({
      template: 'modern',
      content: { ...emptyResumeContent(), summary: 'Test summary.' },
    });
    expect(pdf[0]).toBe(0x25); // %
    expect(pdf[1]).toBe(0x50); // P
    expect(pdf[2]).toBe(0x44); // D
    expect(pdf[3]).toBe(0x46); // F
    expect(pdf.length).toBeGreaterThan(1000);
  }, 30_000);

  it('renders the classic template', async () => {
    const pdf = await renderResumeToPdf({
      template: 'classic',
      content: emptyResumeContent(),
    });
    expect(pdf.length).toBeGreaterThan(1000);
  }, 30_000);
});
