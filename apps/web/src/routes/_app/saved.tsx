import { trpc } from '@/lib/trpc';
import type { JobListItem, UserJobStatus } from '@eh/schema';
import { Link, createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/_app/saved')({
  component: SavedJobs,
});

const COLUMNS: { status: UserJobStatus; title: string; description: string }[] = [
  { status: 'saved', title: 'Saved', description: 'Marked for later. Not applied yet.' },
  { status: 'applied', title: 'Applied', description: 'You sent the application.' },
  { status: 'interview', title: 'Interviewing', description: 'In an active conversation.' },
  { status: 'passed', title: 'Passed', description: 'Decided not to pursue.' },
];

function SavedJobs() {
  const myJobs = trpc.job.myJobs.useQuery();

  const grouped: Record<UserJobStatus, JobListItem[]> = {
    saved: [],
    applied: [],
    interview: [],
    passed: [],
  };
  for (const j of myJobs.data ?? []) {
    if (j.userStatus) grouped[j.userStatus].push(j);
  }

  const total = myJobs.data?.length ?? 0;

  return (
    <div className="mx-auto max-w-7xl px-6 py-16 md:px-10 md:py-20">
      <div className="mb-12">
        <p className="eyebrow mb-3">§ Tracked</p>
        <h1 className="font-display text-balance text-5xl font-medium leading-tight md:text-6xl">
          Your application <em className="text-[var(--terracotta)]">desk.</em>
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[var(--ink)]/80">
          Every role you've saved, applied to, or moved through. Update status from any job's detail
          page.
        </p>
      </div>

      <div className="rule-thin mb-8" />

      {myJobs.isLoading && <p className="font-mono-tab text-sm text-[var(--muted)]">Loading…</p>}

      {myJobs.data && total === 0 && (
        <div className="border border-[var(--rule)] bg-[var(--paper-2)] p-16 text-center">
          <p className="font-display text-2xl italic">Nothing tracked yet.</p>
          <p className="mt-3 text-[var(--muted)]">
            Save a few from the{' '}
            <Link to="/jobs" className="link-underline text-[var(--ink)]">
              jobs page
            </Link>{' '}
            to start your application desk.
          </p>
        </div>
      )}

      {myJobs.data && total > 0 && (
        <div className="grid gap-px bg-[var(--rule)] md:grid-cols-4">
          {COLUMNS.map((col) => (
            <section key={col.status} className="bg-[var(--paper)]">
              <header className="border-b border-[var(--rule)] px-5 py-4">
                <div className="flex items-baseline justify-between">
                  <h2 className="font-display text-xl">{col.title}</h2>
                  <span className="font-mono-tab text-xs uppercase tracking-widest text-[var(--terracotta)]">
                    {String(grouped[col.status].length).padStart(2, '0')}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[var(--muted)]">{col.description}</p>
              </header>

              <ul className="divide-y divide-[var(--rule)]">
                {grouped[col.status].map((j) => (
                  <li key={j.id}>
                    <Link
                      to="/jobs/$id"
                      params={{ id: j.id }}
                      className="block px-5 py-4 transition-colors hover:bg-[var(--paper-2)]"
                    >
                      <p className="font-display text-base leading-snug">{j.title}</p>
                      <p className="mt-1 text-sm text-[var(--ink)]/80">{j.company.name}</p>
                      {j.location && (
                        <p className="mt-1 text-xs text-[var(--muted)]">{j.location}</p>
                      )}
                    </Link>
                  </li>
                ))}
                {grouped[col.status].length === 0 && (
                  <li className="px-5 py-6 text-center text-xs text-[var(--muted)]">—</li>
                )}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
