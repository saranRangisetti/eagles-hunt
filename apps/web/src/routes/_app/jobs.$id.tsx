import { trpc } from '@/lib/trpc';
import type { UserJobStatus } from '@eh/schema';
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router';
import { toast } from 'sonner';

export const Route = createFileRoute('/_app/jobs/$id')({
  component: JobDetail,
});

const STATUS_OPTIONS: { value: UserJobStatus; label: string }[] = [
  { value: 'saved', label: 'Saved' },
  { value: 'applied', label: 'Applied' },
  { value: 'interview', label: 'Interviewing' },
  { value: 'passed', label: 'Passed' },
];

function JobDetail() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const utils = trpc.useUtils();
  const query = trpc.job.getById.useQuery({ id });

  const save = trpc.job.save.useMutation({
    onSuccess: () => {
      utils.job.getById.invalidate({ id });
      utils.job.search.invalidate();
      utils.job.myJobs.invalidate();
    },
    onError: (e) => toast.error(e.message),
  });

  const updateStatus = trpc.job.updateStatus.useMutation({
    onSuccess: () => {
      utils.job.getById.invalidate({ id });
      utils.job.myJobs.invalidate();
      toast.success('Status updated');
    },
    onError: (e) => toast.error(e.message),
  });

  const remove = trpc.job.remove.useMutation({
    onSuccess: () => {
      utils.job.getById.invalidate({ id });
      utils.job.search.invalidate();
      utils.job.myJobs.invalidate();
      toast.success('Removed from your list');
    },
    onError: (e) => toast.error(e.message),
  });

  if (query.isLoading) {
    return (
      <p className="mx-auto max-w-3xl px-6 py-16 font-mono-tab text-sm text-[var(--muted)]">
        Loading…
      </p>
    );
  }
  if (query.isError || !query.data) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-16">
        <p className="font-display text-3xl italic">Not found.</p>
        <Link to="/jobs" className="link-underline mt-4 inline-block">
          ← Back to jobs
        </Link>
      </div>
    );
  }

  const job = query.data;
  const currentStatus = job.userStatus;

  return (
    <article className="mx-auto max-w-3xl px-6 py-16 md:px-8 md:py-20">
      <button
        type="button"
        onClick={() => navigate({ to: '/jobs' })}
        className="link-underline mb-12 text-sm text-[var(--muted)]"
      >
        ← Back to jobs
      </button>

      <header className="mb-10">
        <p className="eyebrow mb-3">
          {job.company.name}
          {' · '}
          <span className="lowercase tracking-widest">{job.source}</span>
        </p>
        <h1 className="font-display text-balance text-4xl font-medium leading-tight md:text-5xl">
          {job.title}
        </h1>
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
          {job.location && <span className="text-[var(--ink)]">{job.location}</span>}
          <span className="font-mono-tab text-xs uppercase tracking-widest text-[var(--muted)]">
            {job.remoteKind}
          </span>
          {job.postedAt && (
            <span className="font-mono-tab text-xs uppercase tracking-widest text-[var(--muted)]">
              Posted {new Date(job.postedAt).toLocaleDateString()}
            </span>
          )}
        </div>
      </header>

      {/* Action bar */}
      <div className="mb-12 flex flex-wrap items-center gap-3 border-y border-[var(--rule)] py-5">
        <a href={job.sourceUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">
          Apply on {job.company.name} →
        </a>

        {currentStatus ? (
          <>
            <select
              value={currentStatus}
              onChange={(e) =>
                updateStatus.mutate({ jobId: job.id, status: e.target.value as UserJobStatus })
              }
              disabled={updateStatus.isPending}
              className="border border-[var(--rule)] bg-transparent px-3 py-2 font-mono-tab text-xs uppercase tracking-widest focus:border-[var(--ink)] focus:outline-none"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => remove.mutate({ jobId: job.id })}
              disabled={remove.isPending}
              className="link-underline text-sm text-[var(--terracotta)]"
            >
              Remove
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => save.mutate({ jobId: job.id, status: 'saved' })}
              disabled={save.isPending}
              className="btn-ghost"
            >
              ★ Save
            </button>
            <button
              type="button"
              onClick={() => save.mutate({ jobId: job.id, status: 'applied' })}
              disabled={save.isPending}
              className="btn-ghost"
            >
              Mark applied
            </button>
            <button
              type="button"
              onClick={() => save.mutate({ jobId: job.id, status: 'passed' })}
              disabled={save.isPending}
              className="link-underline ml-auto text-sm text-[var(--muted)]"
            >
              Pass
            </button>
          </>
        )}
      </div>

      {/* Description */}
      {job.description ? (
        <div className="prose-editorial whitespace-pre-wrap font-sans text-[15px] leading-[1.8] text-[var(--ink)]/90">
          {job.description}
        </div>
      ) : (
        <p className="text-[var(--muted)]">
          No description provided. Click "Apply" to view on the source site.
        </p>
      )}

      <footer className="mt-16 border-t border-[var(--rule)] pt-6 font-mono-tab text-xs uppercase tracking-widest text-[var(--muted)]">
        Source:{' '}
        <a
          href={job.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="link-underline text-[var(--ink)]"
        >
          {job.sourceUrl}
        </a>
      </footer>
    </article>
  );
}
