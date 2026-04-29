import { trpc } from '@/lib/trpc';
import type { RemoteKind } from '@eh/schema';
import { Link, createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';

export const Route = createFileRoute('/_app/jobs/')({
  component: JobsIndex,
});

const REMOTE_OPTIONS: { value: RemoteKind; label: string }[] = [
  { value: 'remote', label: 'Remote' },
  { value: 'hybrid', label: 'Hybrid' },
  { value: 'on-site', label: 'On-site' },
];

const POSTED_OPTIONS: { value: number | undefined; label: string }[] = [
  { value: undefined, label: 'Any time' },
  { value: 1, label: 'Past 24 hours' },
  { value: 7, label: 'Past week' },
  { value: 30, label: 'Past month' },
];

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
        <p className="eyebrow mb-3">§ Jobs</p>
        <h1 className="font-display text-balance text-5xl font-medium leading-tight md:text-6xl">
          Open positions, <em className="text-[var(--terracotta)]">curated.</em>
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[var(--ink)]/80">
          A hand-picked set of companies hiring right now. Search by role, company, or skill. Save
          anything that catches your eye — auto-fill is one click away.
        </p>
      </div>

      <div className="rule-thin mb-8" />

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
              className={`border px-3 py-1 text-sm transition-colors ${
                remoteFilters.includes(opt.value)
                  ? 'border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)]'
                  : 'border-[var(--rule)] text-[var(--ink)] hover:border-[var(--ink)]'
              }`}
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
            className="border border-[var(--rule)] bg-transparent px-3 py-1 text-sm text-[var(--ink)] focus:border-[var(--ink)] focus:outline-none"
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
            className="link-underline text-sm text-[var(--muted)]"
          >
            Reset
          </button>
        )}
      </div>

      {/* Results */}
      {search.isLoading && <p className="font-mono-tab text-sm text-[var(--muted)]">Searching…</p>}

      {search.data && search.data.items.length === 0 && (
        <div className="border border-[var(--rule)] bg-[var(--paper-2)] p-16 text-center">
          <p className="font-display text-2xl italic">No results.</p>
          <p className="mt-3 text-[var(--muted)]">
            Try a different search term or clear the filters.
          </p>
        </div>
      )}

      {search.data && search.data.items.length > 0 && (
        <>
          <p className="eyebrow mb-6">
            {search.data.items.length} result{search.data.items.length === 1 ? '' : 's'}
          </p>
          <ul className="grid gap-px bg-[var(--rule)]">
            {search.data.items.map((job, i) => (
              <li
                key={job.id}
                className="bg-[var(--paper)] transition-colors hover:bg-[var(--paper-2)]"
              >
                <Link to="/jobs/$id" params={{ id: job.id }} className="block px-6 py-6 md:px-8">
                  <div className="flex items-baseline justify-between gap-4">
                    <p className="font-mono-tab text-xs uppercase tracking-widest text-[var(--terracotta)]">
                      {String(i + 1).padStart(3, '0')}
                    </p>
                    <p className="font-mono-tab text-xs uppercase tracking-widest text-[var(--muted)]">
                      {job.postedAt
                        ? new Date(job.postedAt).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                          })
                        : '—'}
                    </p>
                  </div>
                  <p className="mt-3 font-display text-2xl leading-snug">{job.title}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-[var(--muted)]">
                    <span className="font-medium text-[var(--ink)]">{job.company.name}</span>
                    {job.location && <span>· {job.location}</span>}
                    <span className="font-mono-tab text-xs uppercase tracking-widest">
                      · {job.remoteKind}
                    </span>
                    {job.userStatus && (
                      <span className="ml-auto font-mono-tab text-xs uppercase tracking-widest text-[var(--terracotta)]">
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
