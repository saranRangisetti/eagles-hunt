import { greenhouseAdapter } from './greenhouse';
import type { SiteAdapter } from './types';

/** Order matters — first match wins. */
export const ADAPTERS: SiteAdapter[] = [greenhouseAdapter];

export function findAdapter(): SiteAdapter | null {
  for (const a of ADAPTERS) {
    try {
      if (a.detect()) return a;
    } catch {
      // Adapter detection threw — skip
    }
  }
  return null;
}
