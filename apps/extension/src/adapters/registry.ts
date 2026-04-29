import { greenhouseAdapter } from './greenhouse';
import { leverAdapter } from './lever';
import type { SiteAdapter } from './types';
import { workdayAdapter } from './workday';

/** Order matters — first match wins. */
export const ADAPTERS: SiteAdapter[] = [greenhouseAdapter, leverAdapter, workdayAdapter];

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
