import { trpc } from '@/lib/trpc';
import type { RemoteKind } from '@eh/schema';
import { Link, createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';

export const Route = createFileRoute('/_app/jobs/')({
  component: JobsIndex,
});

const REMOTE_OPTIONS: { value: RemoteKind; label: string; color: string }[] = [
  { value: 'remote', label: 'Remote', color: 'lime' },
  { value: 'hybrid', label: 'Hybrid', color: 'cyan' },
  { value: 'on-site', label: 'On-site', color: 'amber' },
];

const POSTED_OPTIONS: { value: number | undefined; label: string }[] = [
  { value: undefined, label: 'Any time' },
  { value: 1, label: 'Past 24 hours' },
  { value: 7, label: 'Past week' },
  { value: 30, label: 'Past month' },
];

function remoteColor(kind: RemoteKind): string {
  if (kind === 'remote') return 'lime';
  if (kind === 'hybrid') return 'cyan';
  return 'amber';
}

function statusColor(status: string): string {
  if (status === 'saved') return 'cyan';
  if (status === 'applied') return 'violet';
  if (status === 'interview') return 'amber';
  return 'pink';
}

function JobsIndex() {
  const [q, setQ] = useState('');
  const [submittedQ, setSubmittedQ] = useState('');
  const [remoteFilters, setRemoteFilters] = useState<RemoteKind[]>([]);
  const [postedWithinDays, setPostedWithinDays] = useState<number | undefined>(undefined);

  const search = trpc.job.search.useQuery({
    q: submittedQ || undefined,
    remoteKind: remoteFilters.length > 0 ? remoteFilters : undefined,
    postedWithinDays,
    cursor: 0,
    limit: 30,
  });

  const toggleRemote = (kind: RemoteKind) => {
    setRemoteFilters((prev) =>
      prev.includes(kind) ? prev.filter((k) => k !== kind) : [...prev, kind],
    );
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-16 md:px-12 md:py-20">
      <div className="mb-12">
        <span className="chip" data-color="cyan">
          § Jobs
        </span>
        <h1 className="font-display mt-4 text-balance text-5xl font-semibold leading-tight md:text-6xl">
          Open positions, <span className="gradient-text">curated.</span>
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[var(--text-2)]">
          A hand-picked set of companies hiring right now. Search by role, company, or skill. Save
          anything that catches your eye — auto-fill is one click away.
        </p>
      </div>

      {/* Search bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSubmittedQ(q);
        }}
        className="mb-8"
      >
        <div className="flex gap-3">
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search title, location, or description…"
            className="field flex-1"
          />
          <button type="submit" className="btn-primary whitespace-nowrap">
            Search →
          </button>
        </div>
      </form>

      {/* Filters */}
      <div className="mb-12 flex flex-wrap items-center gap-x-8 gap-y-4">
        <div className="flex items-center gap-3">
          <span className="eyebrow">Remote</span>
          {REMOTE_OPTIONS.map((opt) => (
            <button
              type="button"
              key={opt.value}
              onClick={() => toggleRemote(opt.value)}
              className={remoteFilters.includes(opt.value) ? 'btn-primary' : 'chip'}
              {...(!remoteFilters.includes(opt.value) ? { 'data-color': opt.color } : {})}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <span className="eyebrow">Posted</span>
          <select
            value={postedWithinDays ?? ''}
            onChange={(e) =>
              setPostedWithinDays(e.target.value ? Number(e.target.value) : undefined)
            }
            className="field"
            style={{ width: 'auto', padding: '0.375rem 0.75rem' }}
          >
            {POSTED_OPTIONS.map((opt) => (
              <option key={opt.label} value={opt.value ?? ''}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {(submittedQ || remoteFilters.length > 0 || postedWithinDays !== undefined) && (
          <button
            type="button"
            onClick={() => {
              setQ('');
              setSubmittedQ('');
              setRemoteFilters([]);
              setPostedWithinDays(undefined);
            }}
            className="link-underline text-sm text-[var(--text-2)]"
          >
            Reset
          </button>
        )}
      </div>

      {/* Results */}
      {search.isLoading && <p className="font-mono-tab text-sm text-[var(--text-3)]">Searching…</p>}

      {search.data && search.data.items.length === 0 && (
        <div className="glass p-16 text-center">
          <p className="font-display text-2xl font-semibold">No results.</p>
          <p className="mt-3 text-[var(--text-2)]">
            Try a different search term or clear the filters.
          </p>
        </div>
      )}

      {search.data && search.data.items.length > 0 && (
        <>
          <p className="eyebrow mb-6">
            {search.data.items.length} result{search.data.items.length === 1 ? '' : 's'}
          </p>
          <ul className="flex flex-col gap-3">
            {search.data.items.map((job, i) => (
              <li key={job.id}>
                <Link
                  to="/jobs/$id"
                  params={{ id: job.id }}
                  className="glass card-hover block px-6 py-5 md:px-8"
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <p className="font-mono-tab text-xs uppercase tracking-widest text-[var(--text-3)]">
                      {String(i + 1).padStart(3, '0')}
                    </p>
                    <p className="font-mono-tab text-xs uppercase tracking-widest text-[var(--text-3)]">
                      {job.postedAt
                        ? new Date(job.postedAt).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                          })
                        : '—'}
                    </p>
                  </div>
                  <p className="font-display mt-3 text-2xl font-semibold leading-snug">
                    {job.title}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="font-medium text-[var(--text)]">{job.company.name}</span>
                    {job.location && (
                      <span className="text-sm text-[var(--text-2)]">· {job.location}</span>
                    )}
                    <span className="chip" data-color={remoteColor(job.remoteKind as RemoteKind)}>
                      {job.remoteKind}
                    </span>
                    {job.userStatus && (
                      <span className="chip ml-auto" data-color={statusColor(job.userStatus)}>
                        ★ {job.userStatus}
                      </span>
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
