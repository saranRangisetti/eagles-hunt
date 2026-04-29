import { useEffect, useState } from 'react';
import { type ResumeMetaWire, listResumes } from '../lib/api-resumes';
import { getActiveResumeId, setActiveResumeId } from '../lib/storage';

interface Props {
  onChange: (id: string | null) => void;
}

export function ResumePicker({ onChange }: Props) {
  const [resumes, setResumes] = useState<ResumeMetaWire[] | null>(null);
  const [activeId, setLocalActiveId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [list, active] = await Promise.all([listResumes(), getActiveResumeId()]);
        if (cancelled) return;
        setResumes(list);

        let chosen = active;
        if (!chosen || !list.find((r) => r.id === chosen)) {
          chosen = list.find((r) => r.isDefault)?.id ?? list[0]?.id ?? null;
          if (chosen) await setActiveResumeId(chosen);
        }
        setLocalActiveId(chosen);
        onChange(chosen);
      } catch (e) {
        if (!cancelled) setError((e as Error).message);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [onChange]);

  if (error) {
    return <p className="mt-3 text-xs text-[var(--terracotta)]">Couldn't load résumés: {error}</p>;
  }
  if (!resumes) {
    return <p className="mt-3 text-xs text-[var(--muted)]">Loading résumés…</p>;
  }
  if (resumes.length === 0) {
    return (
      <p className="mt-3 text-xs text-[var(--muted)]">
        No résumés yet. Create one in the web app first.
      </p>
    );
  }

  return (
    <div className="mt-3">
      <label htmlFor="resume-picker" className="eyebrow block mb-1">
        Use résumé
      </label>
      <select
        id="resume-picker"
        value={activeId ?? ''}
        onChange={async (e) => {
          const id = e.target.value || null;
          setLocalActiveId(id);
          await setActiveResumeId(id);
          onChange(id);
        }}
        className="w-full border border-[var(--rule)] bg-transparent px-2 py-1.5 text-sm focus:border-[var(--ink)] focus:outline-none"
      >
        {resumes.map((r) => (
          <option key={r.id} value={r.id}>
            {r.title}
            {r.isDefault ? ' (default)' : ''}
          </option>
        ))}
      </select>
    </div>
  );
}
