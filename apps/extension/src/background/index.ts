import type { ExtMessage } from '../lib/messages';
import { getStoredSession, setStoredSession } from '../lib/storage';

chrome.runtime.onInstalled.addListener(() => {
  console.log('[eagles-hunt] extension installed');
});

chrome.runtime.onMessage.addListener((msg: ExtMessage, _sender, sendResponse) => {
  (async () => {
    if (msg.type === 'SESSION_FOUND') {
      await setStoredSession(msg.payload);
      console.log('[eagles-hunt] session captured for', msg.payload.email ?? '<no email>');
      sendResponse({ ok: true });
    } else if (msg.type === 'SESSION_CLEARED') {
      await setStoredSession(null);
      sendResponse({ ok: true });
    } else if (msg.type === 'GET_SESSION') {
      const session = await getStoredSession();
      const result: ExtMessage = { type: 'GET_SESSION_RESULT', payload: session };
      sendResponse(result);
    }
  })();
  return true; // keep the message channel open for async sendResponse
});
