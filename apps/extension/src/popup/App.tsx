import { useEffect, useState } from 'react';
import type { SessionPayload } from '../lib/messages';
import { getStoredSession, onSessionChange } from '../lib/storage';

export function App() {
  const [session, setSession] = useState<SessionPayload | null | 'loading'>('loading');

  useEffect(() => {
    let unsub = () => {};
    getStoredSession().then((s) => setSession(s));
    unsub = onSessionChange((s) => setSession(s));
    return () => unsub();
  }, []);

  return (
    <main className="p-6">
      <p className="eyebrow mb-2">§ Auto Apply</p>
      <h1 className="font-display text-2xl leading-tight">Eagles Hunt</h1>

      {session === 'loading' && (
        <p className="mt-4 text-sm text-[var(--muted)]">Checking session…</p>
      )}

      {session === null && (
        <div className="mt-4">
          <p className="text-sm text-[var(--ink)]/80">
            You're not signed in to Eagles Hunt yet. Open the web app and log in — the extension
            will pick up your session automatically.
          </p>
          <a
            href="http://localhost:5173/login"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary mt-4 inline-block"
          >
            Open Eagles Hunt →
          </a>
        </div>
      )}

      {session && session !== 'loading' && (
        <div className="mt-4">
          <p className="eyebrow mb-1">Signed in</p>
          <p className="text-sm font-medium">{session.email ?? '<no email>'}</p>
          <p className="mt-4 text-sm text-[var(--ink)]/80">
            Open a job application page on Greenhouse, Lever, or Workday — the extension will offer
            to fill it from your saved résumé.
          </p>
          <p className="mt-4 text-xs text-[var(--muted)]">Site adapters land in the next tasks.</p>
        </div>
      )}
    </main>
  );
}
