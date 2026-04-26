import type { SectionKind } from './types';

const HEADER_MAP: Array<[RegExp, SectionKind]> = [
  [/^(work\s+)?experience$/i, 'experience'],
  [/^employment(\s+history)?$/i, 'experience'],
  [/^professional\s+experience$/i, 'experience'],
  [/^education$/i, 'education'],
  [/^academic\s+(background|history)$/i, 'education'],
  [/^(technical\s+)?skills$/i, 'skills'],
  [/^projects?$/i, 'projects'],
  [/^certifications?$/i, 'certifications'],
  [/^(summary|objective|profile|about)$/i, 'summary'],
];

function matchHeader(line: string): SectionKind | null {
  const cleaned = line.replace(/[:.]+$/, '').trim();
  for (const [re, kind] of HEADER_MAP) {
    if (re.test(cleaned)) return kind;
  }
  return null;
}

export function segmentSections(lines: string[]): Record<SectionKind, string[]> {
  const result: Record<SectionKind, string[]> = {
    summary: [],
    experience: [],
    education: [],
    skills: [],
    projects: [],
    certifications: [],
  };

  let current: SectionKind | null = null;
  for (const line of lines) {
    const header = matchHeader(line);
    if (header) {
      current = header;
      continue;
    }
    if (current) result[current].push(line);
  }
  return result;
}
