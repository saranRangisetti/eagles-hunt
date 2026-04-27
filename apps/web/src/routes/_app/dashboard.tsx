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
    <div className="mx-auto max-w-5xl p-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Your Resumes</h1>
        <div className="flex gap-2">
          <Link to="/import" className="rounded border px-4 py-2">
            Import existing
          </Link>
          <button
            type="button"
            onClick={() => create.mutate({})}
            disabled={create.isPending}
            className="rounded bg-zinc-900 px-4 py-2 text-white disabled:opacity-50"
          >
            {create.isPending ? 'Creating…' : 'New resume'}
          </button>
        </div>
      </div>

      {list.isLoading && <p>Loading…</p>}
      {list.data && list.data.length === 0 && (
        <div className="rounded border p-8 text-center text-zinc-600">
          No resumes yet. Create a new one or import an existing PDF.
        </div>
      )}
      <ul className="grid gap-3 md:grid-cols-2">
        {list.data?.map((r) => (
          <li key={r.id} className="rounded border bg-white p-4">
            <Link to="/editor/$id" params={{ id: r.id }} className="block">
              <p className="font-semibold">{r.title}</p>
              <p className="text-sm text-zinc-600">
                {r.template} · updated {new Date(r.updatedAt).toLocaleDateString()}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
