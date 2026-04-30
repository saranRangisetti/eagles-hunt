import { findAdapter } from '../adapters/registry';
import type { ExtMessage } from '../lib/messages';
import { mountSidebar } from '../sidebar';

const adapter = findAdapter();
if (adapter) {
  console.log(`[eagles-hunt] adapter ready: ${adapter.name}`);
  // Auto-mount the sidebar on supported pages
  setTimeout(() => mountSidebar(), 800);
}

chrome.runtime.onMessage.addListener((msg: ExtMessage, _sender, sendResponse) => {
  if (msg.type !== 'FILL_REQUEST') return false;

  (async () => {
    if (!adapter) {
      const result: ExtMessage = {
        type: 'FILL_RESULT',
        ok: false,
        error: 'No adapter for this site',
      };
      sendResponse(result);
      return;
    }
    try {
      const { getResume } = await import('../lib/api-resumes');
      const full = await getResume(msg.resumeId);
      const r = await adapter.fill(full.content);
      const result: ExtMessage = {
        type: 'FILL_RESULT',
        ok: true,
        filledCount: r.filled,
        skipped: r.skipped,
      };
      sendResponse(result);
    } catch (e) {
      const result: ExtMessage = { type: 'FILL_RESULT', ok: false, error: (e as Error).message };
      sendResponse(result);
    }
  })();
  return true;
});
