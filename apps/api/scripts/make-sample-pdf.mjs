import { PDFDocument, StandardFonts } from 'pdf-lib';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const lines = [
  'Ada Lovelace',
  'ada@example.com  +1 555-0100  London, UK',
  '',
  'EXPERIENCE',
  'Programmer — Analytical Engines',
  'Jan 2024 — Present',
  '- Designed the first algorithm intended for a machine.',
  "- Translated and annotated Menabrea's memoir.",
  '',
  'EDUCATION',
  'Cambridge University',
  'B.Sc. Computer Science',
  'Sep 2020 — Jun 2024',
  '',
  'SKILLS',
  'TypeScript, React, Node.js, PostgreSQL',
];

const doc = await PDFDocument.create();
const page = doc.addPage([612, 792]);
const font = await doc.embedFont(StandardFonts.Helvetica);
let y = 750;
for (const line of lines) {
  page.drawText(line, { x: 50, y, size: 11, font });
  y -= 16;
}
const bytes = await doc.save();

const outDir = resolve('src/services/parser/__fixtures__');
mkdirSync(outDir, { recursive: true });
const out = resolve(outDir, 'sample.pdf');
writeFileSync(out, bytes);
console.log('Wrote', out);
