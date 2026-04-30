import { trpc } from '@/lib/trpc';
import { Link, createFileRoute, useNavigate } from '@tanstack/react-router';
import { toast } from 'sonner';

export const Route = createFileRoute('/_app/dashboard')({
  component: Dashboard,
});

function Dashboard() {
  const navigate = useNavigate();
  const list = trpc.resume.list.useQuery();
  const create = trpc.resume.create.useMutation({
    onSuccess: (r) => navigate({ to: '/editor/$id', params: { id: r.id } }),
    onError: (e) => toast.error(e.message),
  });

  return (
    <div className="mx-auto max-w-7xl px-6 py-12 md:px-10 md:py-16">
      <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
        <div>
          <span className="chip" data-color="violet">
            § Library
          </span>
          <h1 className="font-display mt-4 text-balance text-5xl font-semibold leading-tight md:text-6xl">
            Your <span className="gradient-text">résumés.</span>
          </h1>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/jobs" className="btn-ghost">
            Find jobs
          </Link>
          <Link to="/import" className="btn-ghost">
            Import existing
          </Link>
          <button
            type="button"
            onClick={() => create.mutate({})}
            disabled={create.isPending}
            className="btn-primary"
          >
            {create.isPending ? '…' : 'New résumé →'}
          </button>
        </div>
      </div>

      {list.isLoading && <p className="font-mono-tab text-sm text-[var(--text-3)]">Loading…</p>}

      {list.data && list.data.length === 0 && (
        <div className="glass p-16 text-center">
          <p className="font-display text-3xl font-semibold">Empty page, fresh start.</p>
          <p className="mt-3 text-[var(--text-2)]">
            Create a new résumé or import an existing PDF.
          </p>
        </div>
      )}

      <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {list.data?.map((r, i) => (
          <li key={r.id}>
            <Link to="/editor/$id" params={{ id: r.id }} className="glass card-hover block p-6">
              <div className="flex items-start justify-between">
                <span className="chip" data-color={r.template === 'modern' ? 'cyan' : 'amber'}>
                  {r.template}
                </span>
                <span className="font-mono-tab text-xs uppercase tracking-widest text-[var(--text-3)]">
                  {String(i + 1).padStart(2, '0')}
                </span>
              </div>
              <p className="font-display mt-6 text-2xl font-semibold leading-snug">{r.title}</p>
              <p className="mt-2 font-mono-tab text-xs text-[var(--text-3)]">
                Updated {new Date(r.updatedAt).toLocaleDateString()}
              </p>
              {r.isDefault && (
                <p className="mt-3 font-mono-tab text-xs uppercase tracking-widest text-[var(--violet-soft)]">
                  ★ Default
                </p>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
