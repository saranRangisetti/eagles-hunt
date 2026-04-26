import { describe, expect, it } from 'vitest';
import { extractContact } from './contact';

describe('extractContact', () => {
  it('finds name, email, phone, location', () => {
    const lines = ['Ada Lovelace', 'ada@example.com  +1 (555) 010-0100  London, UK', 'EXPERIENCE'];
    const c = extractContact(lines);
    expect(c.fullName).toBe('Ada Lovelace');
    expect(c.email).toBe('ada@example.com');
    expect(c.phone).toMatch(/555/);
    expect(c.location).toMatch(/London/);
  });

  it('classifies LinkedIn and GitHub links', () => {
    const lines = [
      'Ada',
      'ada@x.com',
      'https://www.linkedin.com/in/ada',
      'https://github.com/ada',
      'EXPERIENCE',
    ];
    const c = extractContact(lines);
    const labels = c.links.map((l) => l.label);
    expect(labels).toContain('LinkedIn');
    expect(labels).toContain('GitHub');
  });

  it('handles missing fields gracefully', () => {
    const lines = ['Mystery Person', 'no-email-here', 'EXPERIENCE'];
    const c = extractContact(lines);
    expect(c.fullName).toBe('Mystery Person');
    expect(c.email).toBe('');
    expect(c.phone).toBeUndefined();
  });
});
