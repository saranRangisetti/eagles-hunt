import { trpc } from '@/lib/trpc';
import type { JobListItem, UserJobStatus } from '@eh/schema';
import { Link, createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/_app/saved')({
  component: SavedJobs,
});

const COLUMNS: { status: UserJobStatus; title: string; description: string; highlight: boolean }[] =
  [
    {
      status: 'saved',
      title: 'Saved',
      description: 'Marked for later. Not applied yet.',
      highlight: true,
    },
    {
      status: 'applied',
      title: 'Applied',
      description: 'You sent the application.',
      highlight: true,
    },
    {
      status: 'interview',
      title: 'Interviewing',
      description: 'In an active conversation.',
      highlight: true,
    },
    { status: 'passed', title: 'Passed', description: 'Decided not to pursue.', highlight: false },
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
        <span className="pill pill-gold">§ Tracked</span>
        <h1 className="font-display mt-4 text-balance text-5xl font-semibold leading-tight md:text-6xl">
          Your application <span className="text-gold-gradient">desk.</span>
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[var(--text-2)]">
          Every role you've saved, applied to, or moved through. Update status from any job's detail
          page.
        </p>
      </div>

      {myJobs.isLoading && <p className="font-mono-tab text-sm text-[var(--text-3)]">Loading…</p>}

      {myJobs.data && total === 0 && (
        <div className="glass p-16 text-center">
          <p className="font-display text-2xl font-semibold">Nothing tracked yet.</p>
          <p className="mt-3 text-[var(--text-2)]">
            Save a few from the{' '}
            <Link to="/jobs" className="link-underline">
              jobs page
            </Link>{' '}
            to start your application desk.
          </p>
        </div>
      )}

      {myJobs.data && total > 0 && (
        <div className="grid gap-4 md:grid-cols-4">
          {COLUMNS.map((col) => (
            <section key={col.status}>
              <header className="glass mb-3 px-5 py-4">
                <div className="flex items-baseline justify-between">
                  <h2 className="font-display text-xl font-semibold">{col.title}</h2>
                  {col.highlight ? (
                    <span className="pill pill-gold">
                      {String(grouped[col.status].length).padStart(2, '0')}
                    </span>
                  ) : (
                    <span className="font-mono-tab text-xs uppercase tracking-widest text-[var(--text-3)]">
                      {String(grouped[col.status].length).padStart(2, '0')}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-[var(--text-3)]">{col.description}</p>
              </header>

              <ul className="flex flex-col gap-2">
                {grouped[col.status].map((j) => (
                  <li key={j.id}>
                    <Link
                      to="/jobs/$id"
                      params={{ id: j.id }}
                      className="glass card-hover block px-5 py-4"
                    >
                      <p className="font-display text-base font-semibold leading-snug">{j.title}</p>
                      <p className="mt-1 text-sm text-[var(--text-2)]">{j.company.name}</p>
                      {j.location && (
                        <p className="mt-1 text-xs text-[var(--text-3)]">{j.location}</p>
                      )}
                    </Link>
                  </li>
                ))}
                {grouped[col.status].length === 0 && (
                  <li className="glass px-5 py-6 text-center text-xs text-[var(--text-3)]">—</li>
                )}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
