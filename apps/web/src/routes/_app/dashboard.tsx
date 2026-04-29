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
    <div className="mx-auto max-w-6xl px-6 py-16 md:px-12 md:py-24">
      <div className="mb-12 flex items-end justify-between gap-8">
        <div>
          <p className="eyebrow mb-3">§ Library</p>
          <h1 className="font-display text-balance text-5xl font-medium leading-tight md:text-6xl">
            Your résumés.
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

      <div className="rule-thin mb-8" />

      {list.isLoading && <p className="font-mono-tab text-sm text-[var(--muted)]">Loading…</p>}

      {list.data && list.data.length === 0 && (
        <div className="border border-[var(--rule)] bg-[var(--paper-2)] p-16 text-center">
          <p className="font-display text-2xl italic">Empty page, fresh start.</p>
          <p className="mt-3 text-[var(--muted)]">Begin a new résumé or import an existing PDF.</p>
        </div>
      )}

      <ul className="grid gap-px bg-[var(--rule)] md:grid-cols-2">
        {list.data?.map((r, i) => (
          <li key={r.id} className="bg-[var(--paper)] transition-colors hover:bg-[var(--paper-2)]">
            <Link to="/editor/$id" params={{ id: r.id }} className="block p-8">
              <div className="flex items-start justify-between gap-4">
                <p className="font-mono-tab text-xs uppercase tracking-widest text-[var(--terracotta)]">
                  {String(i + 1).padStart(2, '0')}
                </p>
                <p className="font-mono-tab text-xs uppercase tracking-widest text-[var(--muted)]">
                  {r.template} · {new Date(r.updatedAt).toLocaleDateString()}
                </p>
              </div>
              <p className="mt-4 font-display text-3xl leading-snug">{r.title}</p>
              {r.isDefault && (
                <p className="mt-3 font-mono-tab text-xs uppercase tracking-widest text-[var(--terracotta)]">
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
