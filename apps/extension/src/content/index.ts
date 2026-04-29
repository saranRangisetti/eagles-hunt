import type { ResumeContent } from '@eh/schema';
import { findAdapter } from '../adapters/registry';
import type { ExtMessage } from '../lib/messages';

const adapter = findAdapter();
if (adapter) {
  console.log(`[eagles-hunt] adapter ready: ${adapter.name}`);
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
      // Fetch the chosen resume from the API. We can't import @eh/schema's runtime
      // here because content scripts ship as their own bundle — instead, fetch via
      // the typed wrappers the popup uses.
      const { getResume } = await import('../lib/api-resumes');
      const full = await getResume(msg.resumeId);
      const content = full.content as ResumeContent;

      const r = await adapter.fill(content);
      const result: ExtMessage = {
        type: 'FILL_RESULT',
        ok: true,
        filledCount: r.filled,
        skipped: r.skipped,
      };
      // The skipped list is informational; popup currently ignores it but we surface count via console for debugging
      if (r.skipped.length > 0) {
        console.log('[eagles-hunt] skipped fields:', r.skipped);
      }
      sendResponse(result);
    } catch (e) {
      const result: ExtMessage = {
        type: 'FILL_RESULT',
        ok: false,
        error: (e as Error).message,
      };
      sendResponse(result);
    }
  })();

  return true; // keep channel open for async sendResponse
});
