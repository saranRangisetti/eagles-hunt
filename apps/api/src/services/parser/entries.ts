import type { EducationEntry, ExperienceEntry, ProjectEntry } from '@eh/schema';
import { nanoid } from 'nanoid';

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

const MONTHS_ALT = MONTHS.join('|');

const DATE_RANGE_RE = new RegExp(
  `(?:${MONTHS_ALT})[a-z]*\\s+\\d{4}\\s*[-–—]\\s*(?:(?:${MONTHS_ALT})[a-z]*\\s+\\d{4}|present|current)`,
  'i',
);

const SINGLE_DATE_RE = new RegExp(
  `(${MONTHS_ALT})[a-z]*\\s+(\\d{4})|(present|current)|(\\d{4})`,
  'i',
);

function parseDateRange(line: string): { start: string; end: string | null } | null {
  const m = line.match(DATE_RANGE_RE);
  if (!m) return null;
  const parts = m[0].split(/\s*[-–—]\s*/);
  if (parts.length !== 2) return null;
  const part0 = parts[0];
  const part1 = parts[1];
  if (!part0 || !part1) return null;
  const a = parseSingle(part0);
  const b = part1.match(/^(present|current)/i) ? null : parseSingle(part1);
  if (!a) return null;
  return { start: a, end: b };
}

function parseSingle(s: string): string | null {
  const m = s.match(SINGLE_DATE_RE);
  if (!m) return null;
  if (m[1] && m[2]) {
    const month = String(MONTHS.indexOf(m[1].toLowerCase().slice(0, 3)) + 1).padStart(2, '0');
    return `${m[2]}-${month}`;
  }
  if (m[4]) return `${m[4]}-01`; // bare year
  return null;
}

function isBullet(line: string): boolean {
  return /^([•\-*•]|\d+[.)])\s+/.test(line);
}

function stripBullet(line: string): string {
  return line.replace(/^([•\-*•]|\d+[.)])\s+/, '').trim();
}

function splitTitleCompany(line: string): { title: string; company: string } {
  // Common formats: "Title — Company", "Title at Company", "Title, Company", "Title | Company"
  const sep = line.match(/\s+(—|–|-|\||@|\bat\b|,)\s+/i);
  if (!sep || sep.index === undefined) return { title: line, company: '' };
  const left = line.slice(0, sep.index).trim();
  const right = line.slice(sep.index + sep[0].length).trim();
  return { title: left, company: right };
}

interface EntryBlock {
  headerLines: string[];
  bullets: string[];
}

function splitIntoBlocks(lines: string[]): EntryBlock[] {
  const blocks: EntryBlock[] = [];
  let current: EntryBlock | null = null;
  let lastWasBullet = false;

  for (const line of lines) {
    const dateMatch = DATE_RANGE_RE.test(line);
    const bullet = isBullet(line);

    // A new block starts on the line *before* the date range, when the previous line was either nothing or a bullet.
    if (dateMatch && current && current.bullets.length === 0 && current.headerLines.length === 1) {
      // we're still in the header for this block
      current.headerLines.push(line);
      lastWasBullet = false;
      continue;
    }

    if (bullet) {
      if (!current) current = { headerLines: [], bullets: [] };
      current.bullets.push(stripBullet(line));
      lastWasBullet = true;
      continue;
    }

    // Non-bullet, non-date: header-ish
    if (lastWasBullet || !current) {
      if (current) blocks.push(current);
      current = { headerLines: [line], bullets: [] };
    } else {
      current.headerLines.push(line);
    }
    lastWasBullet = false;
  }
  if (current) blocks.push(current);
  return blocks;
}

export function parseExperience(lines: string[]): ExperienceEntry[] {
  return splitIntoBlocks(lines)
    .map((block) => {
      const dateLine = block.headerLines.find((l) => DATE_RANGE_RE.test(l));
      const titleLine = block.headerLines.find((l) => !DATE_RANGE_RE.test(l)) ?? '';
      const range = dateLine ? parseDateRange(dateLine) : null;
      const { title, company } = splitTitleCompany(titleLine);
      if (!title || !range) return null;
      return {
        id: nanoid(10),
        title: title.slice(0, 160),
        company: (company || titleLine).slice(0, 160),
        startDate: range.start,
        endDate: range.end,
        bullets: block.bullets.slice(0, 20),
      } satisfies ExperienceEntry;
    })
    .filter((e): e is ExperienceEntry => e !== null);
}

export function parseEducation(lines: string[]): EducationEntry[] {
  return splitIntoBlocks(lines)
    .map((block) => {
      const dateLine = block.headerLines.find((l) => DATE_RANGE_RE.test(l));
      const nonDateLines = block.headerLines.filter((l) => !DATE_RANGE_RE.test(l));
      const range = dateLine ? parseDateRange(dateLine) : null;
      const school = nonDateLines[0] ?? '';
      const degree = nonDateLines[1] ?? '';
      if (!school || !range) return null;
      return {
        id: nanoid(10),
        school: school.slice(0, 160),
        degree: degree.slice(0, 160) || 'Degree',
        startDate: range.start,
        endDate: range.end,
      } satisfies EducationEntry;
    })
    .filter((e): e is EducationEntry => e !== null);
}

export function parseProjects(lines: string[]): ProjectEntry[] {
  return splitIntoBlocks(lines)
    .map((block) => {
      const name = block.headerLines[0] ?? '';
      const description = (block.headerLines.slice(1).join(' ') || '').slice(0, 500);
      if (!name) return null;
      return {
        id: nanoid(10),
        name: name.slice(0, 160),
        description,
        bullets: block.bullets.slice(0, 15),
      } satisfies ProjectEntry;
    })
    .filter((e): e is ProjectEntry => e !== null);
}
