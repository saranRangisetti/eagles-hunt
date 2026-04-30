import { ashbyAdapter } from './ashby';
import { bamboohrAdapter } from './bamboohr';
import { greenhouseAdapter } from './greenhouse';
import { icimsAdapter } from './icims';
import { leverAdapter } from './lever';
import { smartrecruitersAdapter } from './smartrecruiters';
import type { SiteAdapter } from './types';
import { workableAdapter } from './workable';
import { workdayAdapter } from './workday';

/** Order matters — first match wins. */
export const ADAPTERS: SiteAdapter[] = [
  greenhouseAdapter,
  leverAdapter,
  workdayAdapter,
  workableAdapter,
  bamboohrAdapter,
  icimsAdapter,
  ashbyAdapter,
  smartrecruitersAdapter,
];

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
