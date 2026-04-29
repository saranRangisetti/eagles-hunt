import type { SessionPayload } from './messages';

const SESSION_KEY = 'eh.session';
const ACTIVE_RESUME_KEY = 'eh.activeResumeId';

export async function getStoredSession(): Promise<SessionPayload | null> {
  const got = await chrome.storage.local.get(SESSION_KEY);
  return (got[SESSION_KEY] as SessionPayload | undefined) ?? null;
}

export async function setStoredSession(session: SessionPayload | null): Promise<void> {
  if (session) {
    await chrome.storage.local.set({ [SESSION_KEY]: session });
  } else {
    await chrome.storage.local.remove(SESSION_KEY);
  }
}

export async function getActiveResumeId(): Promise<string | null> {
  const got = await chrome.storage.local.get(ACTIVE_RESUME_KEY);
  return (got[ACTIVE_RESUME_KEY] as string | undefined) ?? null;
}

export async function setActiveResumeId(id: string | null): Promise<void> {
  if (id) {
    await chrome.storage.local.set({ [ACTIVE_RESUME_KEY]: id });
  } else {
    await chrome.storage.local.remove(ACTIVE_RESUME_KEY);
  }
}

/** Subscribe to session changes (e.g., to refresh popup UI). */
export function onSessionChange(cb: (session: SessionPayload | null) => void) {
  const listener = (changes: Record<string, chrome.storage.StorageChange>, areaName: string) => {
    if (areaName !== 'local' || !(SESSION_KEY in changes)) return;
    cb((changes[SESSION_KEY]!.newValue as SessionPayload | undefined) ?? null);
  };
  chrome.storage.onChanged.addListener(listener);
  return () => chrome.storage.onChanged.removeListener(listener);
}
