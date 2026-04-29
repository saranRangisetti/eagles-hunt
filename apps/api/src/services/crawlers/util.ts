import type { RemoteKind } from '@eh/schema';

/**
 * Strip HTML tags and decode common entities for plain-text descriptions.
 * Conservative — keeps line breaks via <br>, <p>, <li>; collapses whitespace.
 */
export function htmlToText(html: string | null | undefined): string {
  if (!html) return '';
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<li[^>]*>/gi, '\n• ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Infer remote kind from a location string and optional title.
 * Greenhouse and Lever both put "Remote" / "United States - Remote" / etc. in location.
 */
export function inferRemoteKind(location: string | null | undefined, title?: string): RemoteKind {
  const blob = `${location ?? ''} ${title ?? ''}`.toLowerCase();
  if (/\b(remote)\b/.test(blob) && /\bhybrid\b/.test(blob)) return 'hybrid';
  if (/\bhybrid\b/.test(blob)) return 'hybrid';
  if (/\bremote\b/.test(blob)) return 'remote';
  if (/\b(on[\s-]?site|onsite|in[\s-]?office)\b/.test(blob)) return 'on-site';
  return 'unknown';
}
