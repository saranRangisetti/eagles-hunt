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

function remoteColor(kind: string): string {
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
      <p className="mx-auto max-w-3xl px-6 py-16 font-mono-tab text-sm text-[var(--text-3)]">
        Loading…
      </p>
    );
  }
  if (query.isError || !query.data) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-16">
        <p className="font-display text-3xl font-semibold">Not found.</p>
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
        className="link-underline mb-12 text-sm text-[var(--text-2)]"
      >
        ← Back to jobs
      </button>

      <div className="glass p-8 md:p-10">
        <header className="mb-8">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="chip" data-color="violet">
              {job.source}
            </span>
            <span className="chip" data-color={remoteColor(job.remoteKind)}>
              {job.remoteKind}
            </span>
            {currentStatus && (
              <span className="chip" data-color={statusColor(currentStatus)}>
                ★ {currentStatus}
              </span>
            )}
          </div>
          <p className="eyebrow mb-3">{job.company.name}</p>
          <h1 className="font-display text-balance text-4xl font-semibold leading-tight gradient-text md:text-5xl">
            {job.title}
          </h1>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[var(--text-2)]">
            {job.location && <span>{job.location}</span>}
            {job.postedAt && (
              <span className="font-mono-tab text-xs uppercase tracking-widest">
                Posted {new Date(job.postedAt).toLocaleDateString()}
              </span>
            )}
          </div>
        </header>

        {/* Action bar */}
        <div className="mb-8 flex flex-wrap items-center gap-3 border-y border-[var(--rule)] py-5">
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
                className="field"
                style={{ width: 'auto', padding: '0.5rem 0.75rem' }}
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
                className="link-underline text-sm text-[var(--pink)]"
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
                className="link-underline ml-auto text-sm text-[var(--text-2)]"
              >
                Pass
              </button>
            </>
          )}
        </div>

        {/* Description */}
        {job.description ? (
          <div className="whitespace-pre-wrap font-sans text-[15px] leading-[1.8] text-[var(--text-2)]">
            {job.description}
          </div>
        ) : (
          <p className="text-[var(--text-2)]">
            No description provided. Click "Apply" to view on the source site.
          </p>
        )}

        <footer className="mt-10 border-t border-[var(--rule)] pt-6 font-mono-tab text-xs uppercase tracking-widest text-[var(--text-3)]">
          Source:{' '}
          <a
            href={job.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="link-underline text-[var(--text-2)]"
          >
            {job.sourceUrl}
          </a>
        </footer>
      </div>
    </article>
  );
}
