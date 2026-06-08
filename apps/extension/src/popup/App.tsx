import { useEffect, useState } from 'react';
import type { ExtMessage, SessionPayload } from '../lib/messages';
import { getStoredSession, onSessionChange } from '../lib/storage';
import { ResumePicker } from './ResumePicker';

interface FillState {
  status: 'idle' | 'no-adapter' | 'filling' | 'done' | 'error';
  filled?: number;
  skipped?: string[];
  error?: string;
  adapterName?: string;
}

const SUPPORTED_HOSTS = ['greenhouse.io', 'jobs.lever.co', 'myworkdayjobs.com'];

export function App() {
  const [session, setSession] = useState<SessionPayload | null | 'loading'>('loading');
  const [resumeId, setResumeId] = useState<string | null>(null);
  const [tabHost, setTabHost] = useState<string | null>(null);
  const [tabId, setTabId] = useState<number | null>(null);
  const [fill, setFill] = useState<FillState>({ status: 'idle' });

  useEffect(() => {
    let unsub = () => {};
    getStoredSession().then((s) => setSession(s));
    unsub = onSessionChange((s) => setSession(s));
    chrome.tabs.query({ active: true, currentWindow: true }).then(([tab]) => {
      if (tab?.url) {
        try {
          setTabHost(new URL(tab.url).host);
        } catch {}
      }
      if (tab?.id !== undefined) setTabId(tab.id);
    });
    return () => unsub();
  }, []);

  const isSupported = tabHost
    ? SUPPORTED_HOSTS.some((h) => tabHost === h || tabHost.endsWith(`.${h}`))
    : false;

  const onFill = async () => {
    if (!resumeId || !tabId) return;
    setFill({ status: 'filling' });
    try {
      const msg: ExtMessage = { type: 'FILL_REQUEST', resumeId };
      const response = (await chrome.tabs.sendMessage(tabId, msg)) as ExtMessage | undefined;
      if (response && response.type === 'FILL_RESULT') {
        if (response.ok) {
          setFill({
            status: 'done',
            ...(response.filledCount !== undefined && { filled: response.filledCount }),
            ...(response.skipped !== undefined && { skipped: response.skipped }),
          });
        } else {
          setFill({ status: 'error', error: response.error ?? 'Fill failed' });
        }
      } else {
        setFill({ status: 'no-adapter' });
      }
    } catch (e) {
      setFill({ status: 'error', error: (e as Error).message });
    }
  };

  return (
    <main className="p-6">
      <p className="eyebrow mb-2">§ Auto Apply</p>
      <h1 className="font-display text-2xl leading-tight">Eagles Hunt</h1>

      {session === 'loading' && (
        <p className="mt-4 text-sm text-[var(--text-2)]">Checking session…</p>
      )}

      {session === null && (
        <div className="mt-4">
          <p className="text-sm text-[var(--text-2)]">
            Sign in to Eagles Hunt to use the extension.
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
        <>
          <p className="eyebrow mt-4 mb-1">Signed in</p>
          <p className="text-sm font-medium">{session.email ?? '<no email>'}</p>

          <ResumePicker onChange={setResumeId} />

          <div className="mt-5 border-t border-[var(--rule)] pt-4">
            {!tabHost && <p className="text-xs text-[var(--text-2)]">Detecting current tab…</p>}

            {tabHost && !isSupported && (
              <p className="text-xs text-[var(--text-2)]">
                This page isn't a supported job board.
                <br />
                Open a Greenhouse, Lever, or Workday application page.
              </p>
            )}

            {tabHost && isSupported && (
              <>
                <p className="eyebrow mb-2">{tabHost}</p>
                <button
                  type="button"
                  onClick={onFill}
                  disabled={!resumeId || fill.status === 'filling'}
                  className="btn-primary w-full disabled:opacity-50"
                >
                  {fill.status === 'filling' ? 'Filling…' : 'Fill this page →'}
                </button>

                {fill.status === 'done' && (
                  <div className="mt-3">
                    <p className="text-sm text-[var(--text)]">
                      Filled {fill.filled ?? 0} field{fill.filled === 1 ? '' : 's'}.
                    </p>
                    {fill.skipped && fill.skipped.length > 0 && (
                      <ul className="mt-2 text-xs text-[var(--text-2)]">
                        {fill.skipped.map((s) => (
                          <li key={s}>· {s}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}

                {fill.status === 'error' && (
                  <p className="mt-3 text-xs text-[var(--gold-soft)]">{fill.error}</p>
                )}

                {fill.status === 'no-adapter' && (
                  <p className="mt-3 text-xs text-[var(--text-2)]">
                    Couldn't reach the page — try refreshing it.
                  </p>
                )}
              </>
            )}
          </div>
        </>
      )}
    </main>
  );
}
