import { describe, expect, it } from 'vitest';
import { parseEducation, parseExperience, parseProjects } from './entries';

describe('parseExperience', () => {
  it('parses one entry with date range and bullets', () => {
    const lines = [
      'Programmer — Analytical Engines',
      'Jan 2024 — Present',
      '- Built first algorithm.',
      '- Translated memoir.',
    ];
    const out = parseExperience(lines);
    expect(out).toHaveLength(1);
    expect(out[0]?.title).toMatch(/Programmer/);
    expect(out[0]?.company).toMatch(/Engines/);
    expect(out[0]?.startDate).toBe('2024-01');
    expect(out[0]?.endDate).toBeNull();
    expect(out[0]?.bullets).toHaveLength(2);
  });

  it('parses two entries separated by date headers', () => {
    const lines = [
      'Engineer — Acme',
      'Mar 2020 — Dec 2023',
      '- Did stuff.',
      'Intern — Beta',
      'Jun 2019 — Aug 2019',
      '- Other stuff.',
    ];
    const out = parseExperience(lines);
    expect(out).toHaveLength(2);
    expect(out[1]?.title).toMatch(/Intern/);
  });
});

describe('parseEducation', () => {
  it('parses school, degree, dates', () => {
    const lines = ['Cambridge University', 'B.Sc. Computer Science', 'Sep 2020 — Jun 2024'];
    const out = parseEducation(lines);
    expect(out).toHaveLength(1);
    expect(out[0]?.school).toMatch(/Cambridge/);
    expect(out[0]?.degree).toMatch(/B\.Sc/);
    expect(out[0]?.startDate).toBe('2020-09');
    expect(out[0]?.endDate).toBe('2024-06');
  });
});

describe('parseProjects', () => {
  it('parses an entry with description and bullets', () => {
    const lines = ['Difference Engine', 'A mechanical computer.', '- Designed gear assembly.'];
    const out = parseProjects(lines);
    expect(out).toHaveLength(1);
    expect(out[0]?.name).toMatch(/Difference/);
    expect(out[0]?.bullets).toHaveLength(1);
  });
});
