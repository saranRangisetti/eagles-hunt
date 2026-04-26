import type { ExtractedText } from './types';

export type Format = 'pdf' | 'docx';

export function detectFormat(bytes: Uint8Array): Format | null {
  if (bytes.length < 4) return null;
  // PDF: %PDF (0x25 0x50 0x44 0x46)
  // Note: with noUncheckedIndexedAccess, bytes[n] is number | undefined.
  // Comparing undefined === 0x25 is false, so this is safe without extra guards.
  if (bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46) {
    return 'pdf';
  }
  // DOCX (ZIP): PK\x03\x04 (0x50 0x4b 0x03 0x04)
  if (bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04) {
    return 'docx';
  }
  return null;
}

export async function extractText(bytes: Uint8Array, format: Format): Promise<ExtractedText> {
  let raw: string;

  if (format === 'pdf') {
    // Import from the lib file directly to avoid pdf-parse's debug-mode side effect:
    // the index.js checks `!module.parent` which can be true in ESM contexts, causing
    // it to try to open './test/data/05-versions-space.pdf' at import time.
    // @ts-expect-error – no types for the internal lib path; we cast below
    const pdfParse = (await import('pdf-parse/lib/pdf-parse.js')).default as (
      buf: Buffer,
    ) => Promise<{ text: string }>;
    const buf = Buffer.from(bytes);
    const result = await pdfParse(buf);
    raw = result.text;
  } else {
    // mammoth: CJS module, use dynamic import for the same reason
    const mammoth = (await import('mammoth')).default;
    const buf = Buffer.from(bytes);
    const result = await mammoth.extractRawText({ buffer: buf });
    raw = result.value;
  }

  const normalized = raw
    .replace(/\r\n/g, '\n')
    .replace(/ /g, ' ')
    .replace(/[\t ]+/g, ' ')
    .trim();

  const lines = normalized
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  return { rawText: normalized, lines };
}
