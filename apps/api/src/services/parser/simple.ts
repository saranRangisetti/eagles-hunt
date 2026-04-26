import type { CertificationEntry } from '@eh/schema';
import { nanoid } from 'nanoid';

const SKILL_SEPARATOR_RE = /[,/|•·]/;
const MONTHS_SHORT = [
  'jan',
  'feb',
  'mar',
  'apr',
  'may',
  'jun',
  'jul',
  'aug',
  'sep',
  'oct',
  'nov',
  'dec',
];
const CERT_DATE_RE = new RegExp(`(${MONTHS_SHORT.join('|')})[a-z]*\\s+(\\d{4})|(\\d{4})`, 'i');

export function parseSkills(lines: string[]): string[] {
  const merged = lines.join(' ');
  const parts = merged
    .split(SKILL_SEPARATOR_RE)
    .map((s) => s.trim())
    .filter(Boolean);
  const seen = new Set<string>();
  const out: string[] = [];
  for (const p of parts) {
    if (p.length > 60) continue;
    const key = p.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(p);
    if (out.length >= 50) break;
  }
  return out;
}

export function parseSummary(lines: string[]): string {
  return lines.join(' ').trim().slice(0, 2000);
}

export function parseCertifications(lines: string[]): CertificationEntry[] {
  const out: CertificationEntry[] = [];
  for (const line of lines) {
    const m = line.match(CERT_DATE_RE);
    let date = '';
    if (m) {
      if (m[1] && m[2]) {
        const idx = MONTHS_SHORT.indexOf(m[1].toLowerCase().slice(0, 3));
        const month = String(idx + 1).padStart(2, '0');
        date = `${m[2]}-${month}`;
      } else if (m[3]) {
        date = `${m[3]}-01`;
      }
    }
    if (!date) continue;
    const stripped = line
      .replace(CERT_DATE_RE, '')
      .replace(/[—–\-,|]+/g, ' ')
      .trim();
    const parts = stripped
      .split(/\s{2,}|\s—\s|\s\|\s/)
      .map((s) => s.trim())
      .filter(Boolean);
    const name = parts[0]?.slice(0, 200) ?? '';
    const issuer = parts[1]?.slice(0, 160) ?? 'Unknown';
    if (!name) continue;
    out.push({ id: nanoid(10), name, issuer, date });
    if (out.length >= 20) break;
  }
  return out;
}
