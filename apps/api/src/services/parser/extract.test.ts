import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { detectFormat, extractText } from './extract';

describe('detectFormat', () => {
  it('detects PDF magic bytes', () => {
    const pdf = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31]);
    expect(detectFormat(pdf)).toBe('pdf');
  });

  it('detects DOCX magic bytes', () => {
    const docx = new Uint8Array([0x50, 0x4b, 0x03, 0x04]);
    expect(detectFormat(docx)).toBe('docx');
  });

  it('returns null for unknown bytes', () => {
    const txt = new Uint8Array([0x68, 0x65, 0x6c, 0x6c, 0x6f]);
    expect(detectFormat(txt)).toBeNull();
  });
});

describe('extractText', () => {
  it('extracts non-empty text from a PDF fixture', async () => {
    const path = resolve(__dirname, '__fixtures__/sample.pdf');
    const bytes = await readFile(path);
    const result = await extractText(new Uint8Array(bytes), 'pdf');
    expect(result.rawText.length).toBeGreaterThan(50);
    expect(result.lines.length).toBeGreaterThan(3);
  });
});
