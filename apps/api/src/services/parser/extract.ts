import { createRequire } from 'node:module';
// Side-effect import: primes vite's ESM module runner so that the CJS bridge
// (pdf-loader.cjs) can load pdf-parse/pdf.js correctly when running under vitest.
// Without at least one pure-ESM module processed through vite's runner first,
// pdf.js's webpack bootstrap mis-handles flate streams and throws InvalidPDFException.
import 'nanoid';
import type { ExtractedText } from './types';

export type Format = 'pdf' | 'docx';

// Load the CJS bridge module using createRequire from the test/caller's URL context.
// pdf-loader.cjs is intentionally a CommonJS file (not TypeScript/ESM) so that
// vite's SSR module transform does not process it. This ensures that pdf-parse
// and its bundled pdf.js webpack bootstrap initialize in a clean CJS context,
// unaffected by the vite SSR transform that alters the module environment when
// pure-ESM packages (nanoid via entries.ts) are in the import graph.
// Lazily loaded on first call to avoid module-level createRequire issues in vite SSR context.
// The .cjs bridge file uses native Node.js require() so that pdf-parse/pdf.js are loaded
// outside vite's patched module system.
let pdfLoader: {
  parsePdf: (buf: Buffer) => Promise<{ text: string }>;
  extractDocx: (opts: { buffer: Buffer }) => Promise<{ value: string }>;
} | null = null;

function getPdfLoader() {
  if (!pdfLoader) {
    const _require = createRequire(import.meta.url);
    pdfLoader = _require('./pdf-loader.cjs') as typeof pdfLoader;
  }
  return pdfLoader!;
}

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

  const buf = Buffer.from(bytes);
  // Catch low-level pdf-parse / mammoth errors (e.g., "Invalid PDF structure" on
  // unusual PDFs from non-Adobe generators). Spec says: always produce a resume,
  // even on partial parse failure — the editor surfaces a "review this" banner.
  try {
    if (format === 'pdf') {
      const result = await getPdfLoader().parsePdf(buf);
      raw = result.text;
    } else {
      const result = await getPdfLoader().extractDocx({ buffer: buf });
      raw = result.value;
    }
  } catch {
    raw = '';
  }

  const normalized = raw
    .replace(/\r\n/g, '\n')
    .replace(/ /g, ' ')
    .replace(/[\t ]+/g, ' ')
    .trim();

  const lines = normalized
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  return { rawText: normalized, lines };
}
