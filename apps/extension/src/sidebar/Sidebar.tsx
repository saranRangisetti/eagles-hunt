import { useEffect, useState } from 'react';
import { findAdapter } from '../adapters/registry';
import { getResume, listResumes } from '../lib/api-resumes';
import type { ResumeFullWire, ResumeMetaWire } from '../lib/api-resumes';
import { extractJd } from '../lib/extract-jd';
import { computeMatch } from '../lib/match-score';
import type { MatchBreakdown } from '../lib/match-score';
import type { SessionPayload } from '../lib/messages';
import { getActiveResumeId, getStoredSession, setActiveResumeId } from '../lib/storage';
import { CompletionBar } from './CompletionBar';
import { MatchScore } from './MatchScore';
import { ResumePickerModal } from './ResumePickerModal';

interface Props {
  onClose: () => void;
}

export function Sidebar({ onClose }: Props) {
  const [session, setSession] = useState<SessionPayload | null | 'loading'>('loading');
  const [resumes, setResumes] = useState<ResumeMetaWire[]>([]);
  const [activeResume, setActiveResume] = useState<ResumeFullWire | null>(null);
  const [match, setMatch] = useState<MatchBreakdown | null>(null);
  const [jd, setJd] = useState<{ title: string | null; company: string | null }>({
    title: null,
    company: null,
  });
  const [filling, setFilling] = useState(false);
  const [filledCount, setFilledCount] = useState(0);
  const [skipped, setSkipped] = useState<string[]>([]);
  const [pickerOpen, setPickerOpen] = useState(false);

  // Initial bootstrap
  useEffect(() => {
    (async () => {
      const s = await getStoredSession();
      setSession(s);
      if (!s) return;
      try {
        const list = await listResumes();
        setResumes(list);
        const activeId =
          (await getActiveResumeId()) || list.find((r) => r.isDefault)?.id || list[0]?.id;
        if (activeId) {
          await setActiveResumeId(activeId);
          const full = await getResume(activeId);
          setActiveResume(full);
          // Compute match against the JD on the page
          const ctx = extractJd();
          setJd({ title: ctx.title, company: ctx.company });
          setMatch(computeMatch({ jdText: ctx.text, resume: full.content }));
        }
      } catch (e) {
        console.error('[eh-sidebar] bootstrap failed', e);
      }
    })();
  }, []);

  const onSelectResume = async (id: string) => {
    await setActiveResumeId(id);
    const full = await getResume(id);
    setActiveResume(full);
    const ctx = extractJd();
    setMatch(computeMatch({ jdText: ctx.text, resume: full.content }));
    setPickerOpen(false);
  };

  const onAutofill = async () => {
    if (!activeResume) return;
    setFilling(true);
    setFilledCount(0);
    setSkipped([]);
    try {
      const adapter = findAdapter();
      if (!adapter) throw new Error('No adapter for this site');
      const r = await adapter.fill(activeResume.content);
      setFilledCount(r.filled);
      setSkipped(r.skipped);
    } catch (e) {
      console.error('[eh-sidebar] autofill failed', e);
    } finally {
      setFilling(false);
    }
  };

  // Estimate completion as filled / expected (simple heuristic — count visible inputs on the page)
  const expectedFields = Math.max(
    document.querySelectorAll(
      'input[type="text"], input[type="email"], input[type="tel"], textarea',
    ).length,
    1,
  );
  const completion = Math.min(Math.round((filledCount / expectedFields) * 100), 100);

  if (session === 'loading') {
    return (
      <aside className="eh-sidebar">
        <LoadingState />
      </aside>
    );
  }

  if (!session) {
    return (
      <aside className="eh-sidebar">
        <SignedOutState onClose={onClose} />
      </aside>
    );
  }

  return (
    <>
      <aside className="eh-sidebar">
        {/* Header */}
        <header className="flex items-center justify-between border-b border-[var(--color-rule)] px-4 py-3">
          <a
            href="http://localhost:5173/dashboard"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[15px] font-semibold"
          >
            Eagles Hunt
          </a>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="text-[var(--color-text-3)] hover:text-[var(--color-text)]"
            >
              ✕
            </button>
          </div>
        </header>

        {/* Body — scrollable */}
        <div className="flex-1 overflow-y-auto">
          {/* Match score card */}
          {match && (
            <section className="border-b border-[var(--color-rule)] px-4 py-4">
              <MatchScore breakdown={match} />
              {jd.title && <p className="mt-2 text-sm font-semibold leading-snug">{jd.title}</p>}
              {jd.company && <p className="text-xs text-[var(--color-text-2)]">{jd.company}</p>}
            </section>
          )}

          {/* Primary autofill button */}
          <section className="px-4 py-4">
            <button
              type="button"
              onClick={onAutofill}
              disabled={!activeResume || filling}
              className="w-full rounded-xl px-4 py-3 font-semibold text-[#1a1a18] shadow-sm transition-all disabled:opacity-50"
              style={{
                background: 'linear-gradient(180deg, #c9a961, #a98c4a)',
                boxShadow:
                  '0 1px 0 rgba(255,255,255,0.2) inset, 0 8px 24px -8px rgba(201,169,97,0.4)',
                transition: 'all 400ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            >
              {filling ? 'Filling…' : 'Autofill'}
            </button>
            <p className="mt-2 text-center text-xs text-[var(--color-text-3)]">
              ★ Free during beta · v0.1
            </p>
          </section>

          <div className="border-t border-[var(--color-rule)]" />

          {/* Active resume row */}
          <section className="px-4 py-3">
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="flex w-full items-center justify-between rounded-lg border border-[var(--color-rule)] bg-white px-3 py-2.5 text-left hover:bg-[var(--color-bg-2)]"
            >
              <span>
                <span className="block text-[10px] font-semibold uppercase tracking-widest text-[var(--color-text-3)]">
                  Upload Resume
                </span>
                <span className="block text-sm font-medium">
                  {activeResume?.title ?? 'Choose a resume'}
                </span>
              </span>
              <span className="text-[var(--color-text-3)]">›</span>
            </button>
          </section>

          {/* Generate custom resume — coming soon */}
          <section className="px-4 pb-4">
            <button
              type="button"
              disabled
              className="w-full rounded-lg border border-dashed border-[var(--color-rule)] px-3 py-2.5 text-sm text-[var(--color-text-3)] cursor-not-allowed"
            >
              ✨ Generate Custom Resume — coming soon
            </button>
          </section>

          {/* Skipped (post-fill feedback) */}
          {skipped.length > 0 && (
            <section className="border-t border-[var(--color-rule)] px-4 py-4">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-[var(--color-text-3)]">
                Manual review
              </p>
              <ul className="mt-2 space-y-1 text-xs text-[var(--color-text-2)]">
                {skipped.map((s) => (
                  <li key={s}>· {s}</li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* Completion bar — sticky bottom */}
        <CompletionBar percent={completion} />
      </aside>

      {pickerOpen && (
        <ResumePickerModal
          resumes={resumes}
          activeId={activeResume?.id ?? null}
          onSelect={onSelectResume}
          onClose={() => setPickerOpen(false)}
        />
      )}
    </>
  );
}

function LoadingState() {
  return (
    <div className="flex h-full items-center justify-center text-sm text-[var(--color-text-2)]">
      Loading…
    </div>
  );
}

function SignedOutState({ onClose }: { onClose: () => void }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
      <p className="font-semibold">Sign in to Eagles Hunt</p>
      <p className="text-sm text-[var(--color-text-2)]">
        Open the web app and log in — the extension picks up your session automatically.
      </p>
      <a
        href="http://localhost:5173/login"
        target="_blank"
        rel="noopener noreferrer"
        className="rounded-lg px-4 py-2 text-sm font-semibold text-[#1a1a18]"
        style={{ background: 'linear-gradient(180deg, #c9a961, #a98c4a)' }}
      >
        Open Eagles Hunt →
      </a>
      <button
        type="button"
        onClick={onClose}
        className="mt-2 text-xs text-[var(--color-text-3)] underline"
      >
        Close
      </button>
    </div>
  );
}
