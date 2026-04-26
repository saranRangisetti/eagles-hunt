import { describe, expect, it } from 'vitest';
import { segmentSections } from './segment';

describe('segmentSections', () => {
  it('splits into experience, education, skills', () => {
    const lines = [
      'Ada Lovelace',
      'ada@x.com',
      'EXPERIENCE',
      'Programmer — Engines',
      'Jan 2024 — Present',
      '- Built thing.',
      'EDUCATION',
      'Cambridge — B.Sc.',
      '2020 — 2024',
      'SKILLS',
      'TypeScript, React',
    ];
    const sections = segmentSections(lines);
    expect(Object.keys(sections)).toEqual(
      expect.arrayContaining(['experience', 'education', 'skills']),
    );
    expect(sections.experience?.length).toBeGreaterThan(0);
    expect(sections.skills).toContain('TypeScript, React');
  });

  it('normalizes header variants', () => {
    const lines = ['WORK EXPERIENCE', 'X', 'TECHNICAL SKILLS', 'Y'];
    const sections = segmentSections(lines);
    expect(sections.experience).toEqual(['X']);
    expect(sections.skills).toEqual(['Y']);
  });
});
