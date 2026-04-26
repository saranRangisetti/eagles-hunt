import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseResumeBytes } from './index';

describe('parseResumeBytes — golden corpus', () => {
  it('parses the sample fixture into a valid resume', async () => {
    const bytes = await readFile(resolve(__dirname, '__fixtures__/sample.pdf'));
    const result = await parseResumeBytes(new Uint8Array(bytes), 'application/pdf', 'sample.pdf');
    expect(result.content.contact.fullName).toMatch(/Ada/);
    expect(result.content.contact.email).toMatch(/ada@example\.com/);
    expect(result.content.experience.length).toBeGreaterThan(0);
    expect(result.content.education.length).toBeGreaterThan(0);
    expect(result.content.skills.length).toBeGreaterThan(0);
    expect(result.confidence.experience).not.toBe('empty');
  });

  it('rejects unsupported formats', async () => {
    const bytes = new Uint8Array([0x68, 0x69]);
    await expect(parseResumeBytes(bytes, 'text/plain', 'foo.txt')).rejects.toMatchObject({
      code: 'UNPROCESSABLE_CONTENT',
    });
  });
});
