import { describe, expect, it } from 'vitest';
import { ResumeContent, emptyResumeContent } from './resume';

describe('ResumeContent', () => {
  it('accepts a minimally-valid resume', () => {
    const data = {
      contact: { fullName: 'Ada Lovelace', email: 'ada@example.com', links: [] },
      experience: [],
      education: [],
      skills: [],
      projects: [],
      certifications: [],
    };
    expect(() => ResumeContent.parse(data)).not.toThrow();
  });

  it('rejects an invalid email', () => {
    const data = {
      contact: { fullName: 'Ada', email: 'not-an-email', links: [] },
      experience: [],
      education: [],
      skills: [],
      projects: [],
      certifications: [],
    };
    expect(() => ResumeContent.parse(data)).toThrow(/email/i);
  });

  it('rejects a missing fullName', () => {
    const data = {
      contact: { email: 'ada@example.com', links: [] },
      experience: [],
      education: [],
      skills: [],
      projects: [],
      certifications: [],
    };
    expect(() => ResumeContent.parse(data)).toThrow(/fullName/i);
  });

  it('accepts experience with null endDate (current job)', () => {
    const data = {
      contact: { fullName: 'Ada', email: 'ada@example.com', links: [] },
      experience: [
        {
          id: 'a1',
          company: 'Analytical Engines',
          title: 'Programmer',
          startDate: '1843-01',
          endDate: null,
          bullets: ['Wrote first algorithm.'],
        },
      ],
      education: [],
      skills: [],
      projects: [],
      certifications: [],
    };
    expect(() => ResumeContent.parse(data)).not.toThrow();
  });

  it('emptyResumeContent parses successfully', () => {
    expect(() => ResumeContent.parse(emptyResumeContent())).not.toThrow();
  });

  it('allows up to 50 skills, rejects 51+', () => {
    const make = (n: number) => ({
      contact: { fullName: 'Ada', email: 'ada@example.com', links: [] },
      experience: [],
      education: [],
      skills: Array.from({ length: n }, (_, i) => `skill-${i}`),
      projects: [],
      certifications: [],
    });
    expect(() => ResumeContent.parse(make(50))).not.toThrow();
    expect(() => ResumeContent.parse(make(51))).toThrow();
  });
});
