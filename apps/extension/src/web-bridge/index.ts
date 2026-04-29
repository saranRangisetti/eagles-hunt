/**
 * Content script that runs on the Eagles Hunt web app domain.
 * Reads the Supabase session from localStorage and reports it to the background.
 *
 * Runs at document_idle. Polls every 2s for ~1 min, then settles to every 30s,
 * because we don't want to miss sessions that are persisted slightly after page load.
 */

import type { ExtMessage, SessionPayload } from '../lib/messages';

interface SupabaseStoredSession {
  access_token: string;
  refresh_token: string;
  expires_at: number;
  user?: {
    id: string;
    email?: string;
  };
}

function findSupabaseSession(): SupabaseStoredSession | null {
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key) continue;
    if (!key.startsWith('sb-') || !key.endsWith('-auth-token')) continue;
    const raw = localStorage.getItem(key);
    if (!raw) continue;
    try {
      const parsed = JSON.parse(raw) as SupabaseStoredSession;
      if (parsed?.access_token && parsed?.refresh_token) return parsed;
    } catch {
      // Continue searching
    }
  }
  return null;
}

let lastReportedToken: string | null = null;

function reportSession() {
  const supa = findSupabaseSession();

  if (!supa) {
    if (lastReportedToken !== null) {
      lastReportedToken = null;
      const msg: ExtMessage = { type: 'SESSION_CLEARED' };
      chrome.runtime.sendMessage(msg).catch(() => {});
    }
    return;
  }

  if (supa.access_token === lastReportedToken) return;
  lastReportedToken = supa.access_token;

  const payload: SessionPayload = {
    accessToken: supa.access_token,
    refreshToken: supa.refresh_token,
    expiresAt: supa.expires_at,
    email: supa.user?.email ?? null,
    userId: supa.user?.id ?? '',
  };
  const msg: ExtMessage = { type: 'SESSION_FOUND', payload };
  chrome.runtime.sendMessage(msg).catch(() => {});
}

// Initial probe + decreasing-frequency poll
reportSession();
const fastInterval = setInterval(reportSession, 2_000);
setTimeout(() => {
  clearInterval(fastInterval);
  setInterval(reportSession, 30_000);
}, 60_000);

// Also re-probe on storage events (cross-tab logout/login)
window.addEventListener('storage', reportSession);
