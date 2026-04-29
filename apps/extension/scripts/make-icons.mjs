import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

// Minimal 1x1 PNG (transparent) — base64
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  'base64',
);

const __dirname = dirname(fileURLToPath(import.meta.url));
const out = resolve(__dirname, '../public/icons');
mkdirSync(out, { recursive: true });
for (const size of [16, 48, 128]) {
  writeFileSync(`${out}/icon-${size}.png`, PNG);
}
console.log('Wrote 3 placeholder icons to', out);
