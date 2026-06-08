import { ClassicTemplate, ModernTemplate } from '@eh/templates';
import { useEffect, useState } from 'react';
import type { ResumeFullWire, ResumeMetaWire } from '../lib/api-resumes';
import { getResume } from '../lib/api-resumes';

interface Props {
  resumes: ResumeMetaWire[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onClose: () => void;
}

export function ResumePickerModal({ resumes, activeId, onSelect, onClose }: Props) {
  const [previewId, setPreviewId] = useState<string | null>(activeId);
  const [previewResume, setPreviewResume] = useState<ResumeFullWire | null>(null);
  const [version, setVersion] = useState<'modern' | 'classic'>('modern');

  useEffect(() => {
    if (!previewId) return;
    getResume(previewId)
      .then((r) => {
        setPreviewResume(r);
        setVersion(r.template);
      })
      .catch((e) => {
        console.error('[eh-sidebar] failed to load preview resume', e);
      });
  }, [previewId]);

  const Template = version === 'modern' ? ModernTemplate : ClassicTemplate;

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: backdrop click-to-close is supplemental; Escape is handled via button inside
    <div className="eh-modal-backdrop" onClick={onClose}>
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: stopPropagation on inner panel; no keyboard action needed here */}
      <div className="eh-modal" onClick={(e) => e.stopPropagation()}>
        <header className="flex items-center justify-between border-b border-[var(--color-rule)] px-6 py-4">
          <h2 className="text-base font-semibold">View &amp; Select Your Resume</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="text-[var(--color-text-3)] hover:text-[var(--color-text)]"
          >
            ✕
          </button>
        </header>

        <div className="grid flex-1 grid-cols-[280px_1fr] overflow-hidden">
          {/* Left: list */}
          <aside className="overflow-y-auto border-r border-[var(--color-rule)] p-4">
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-[var(--color-text-3)]">
              Your Resume
            </p>
            <ul className="space-y-1">
              {resumes.map((r) => (
                <li key={r.id}>
                  <button
                    type="button"
                    onClick={() => setPreviewId(r.id)}
                    className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm ${
                      previewId === r.id
                        ? 'bg-[var(--color-bg-2)] font-medium'
                        : 'hover:bg-[var(--color-bg-2)]'
                    }`}
                  >
                    <span className="truncate">{r.title}</span>
                    {r.isDefault && (
                      <span className="ml-2 rounded bg-[var(--color-rose-2)] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-[var(--color-rose)]">
                        Primary
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>

            <div className="mt-4 border-t border-[var(--color-rule)] pt-4">
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-[var(--color-text-3)]">
                Choose version
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setVersion('modern')}
                  className={`flex-1 rounded-md border px-3 py-1.5 text-xs ${
                    version === 'modern'
                      ? 'border-[#c9a961] font-semibold text-[#1a1a18]'
                      : 'border-[var(--color-rule)]'
                  }`}
                >
                  Modern
                </button>
                <button
                  type="button"
                  onClick={() => setVersion('classic')}
                  className={`flex-1 rounded-md border px-3 py-1.5 text-xs ${
                    version === 'classic'
                      ? 'border-[#c9a961] font-semibold text-[#1a1a18]'
                      : 'border-[var(--color-rule)]'
                  }`}
                >
                  Classic
                </button>
              </div>
            </div>
          </aside>

          {/* Right: preview */}
          <main className="overflow-y-auto bg-[var(--color-bg-2)] p-6">
            {previewResume ? (
              <div style={{ transformOrigin: 'top left', transform: 'scale(0.75)' }}>
                <Template content={previewResume.content} />
              </div>
            ) : (
              <p className="text-sm text-[var(--color-text-2)]">Loading preview…</p>
            )}
          </main>
        </div>

        <footer className="flex items-center justify-end gap-3 border-t border-[var(--color-rule)] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="text-sm text-[var(--color-text-2)] hover:text-[var(--color-text)]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => previewId && onSelect(previewId)}
            disabled={!previewId}
            className="rounded-lg px-4 py-2 text-sm font-semibold text-[#1a1a18] disabled:opacity-50"
            style={{
              background: 'linear-gradient(180deg, #c9a961, #a98c4a)',
              transition: 'all 400ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            Continue
          </button>
        </footer>
      </div>
    </div>
  );
}
