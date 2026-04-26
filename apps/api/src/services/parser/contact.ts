import type { ContactInfo } from '@eh/schema';

const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
const PHONE_RE = /(\+?\d[\d\s().-]{7,}\d)/;
const URL_RE = /(https?:\/\/[^\s,]+)/g;
const LOCATION_RE = /([A-Z][a-zA-Z]+(?:\s[A-Z][a-zA-Z]+)*,\s?[A-Z][a-zA-Z. ]+)/;

const SECTION_HEADERS =
  /^(experience|work\s+experience|employment|education|skills|projects|certifications?|summary|objective|profile)\s*:?$/i;

function classifyUrl(url: string): { label: string; url: string } {
  const lower = url.toLowerCase();
  if (lower.includes('linkedin.com')) return { label: 'LinkedIn', url };
  if (lower.includes('github.com')) return { label: 'GitHub', url };
  if (lower.includes('twitter.com') || lower.includes('x.com')) return { label: 'Twitter', url };
  return { label: 'Website', url };
}

export function extractContact(lines: string[]): ContactInfo {
  // Take the first ~10 non-section-header lines as the "top block"
  const top: string[] = [];
  for (const line of lines) {
    if (SECTION_HEADERS.test(line)) break;
    top.push(line);
    if (top.length >= 10) break;
  }

  const blob = top.join(' ');
  const emailMatch = blob.match(EMAIL_RE);
  const phoneMatch = blob.match(PHONE_RE);
  const locationMatch = blob.match(LOCATION_RE);

  const links: { label: string; url: string }[] = [];
  for (const m of blob.matchAll(URL_RE)) {
    const url = m[0];
    if (!url) continue;
    links.push(classifyUrl(url.replace(/[.,;)]+$/, '')));
  }

  // Name: first non-empty line that has no @, no digits, ≤5 words, ≤80 chars
  let fullName = '';
  for (const line of top) {
    const noPunct = line.replace(/[•|\-—]/g, '').trim();
    if (!noPunct) continue;
    if (noPunct.includes('@')) continue;
    if (/\d/.test(noPunct)) continue;
    const words = noPunct.split(/\s+/);
    if (words.length === 0 || words.length > 5) continue;
    if (noPunct.length > 80) continue;
    fullName = noPunct;
    break;
  }

  const result: ContactInfo = {
    fullName: fullName || '',
    email: emailMatch?.[0] ?? '',
    links: links.slice(0, 10),
  };
  if (phoneMatch) result.phone = phoneMatch[0].trim().slice(0, 40);
  if (locationMatch) result.location = locationMatch[0].trim().slice(0, 120);
  return result;
}
