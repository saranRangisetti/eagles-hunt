import { describe, expect, it } from 'vitest';
import { parseCertifications, parseSkills, parseSummary } from './simple';

describe('parseSkills', () => {
  it('splits by commas, slashes, and pipes', () => {
    const out = parseSkills(['TypeScript, React | Node.js / Postgres']);
    expect(out).toEqual(expect.arrayContaining(['TypeScript', 'React', 'Node.js', 'Postgres']));
  });

  it('caps at 50 entries', () => {
    const big = Array.from({ length: 100 }, (_, i) => `s${i}`).join(', ');
    expect(parseSkills([big])).toHaveLength(50);
  });
});

describe('parseSummary', () => {
  it('joins lines into a paragraph', () => {
    const out = parseSummary(['First sentence.', 'Second sentence.']);
    expect(out).toMatch(/First sentence\. Second sentence\./);
  });
});

describe('parseCertifications', () => {
  it('parses lines as cert entries', () => {
    const out = parseCertifications(['AWS Certified — Amazon — Mar 2024']);
    expect(out).toHaveLength(1);
    expect(out[0]?.name).toMatch(/AWS/);
    expect(out[0]?.date).toBe('2024-03');
  });
});
