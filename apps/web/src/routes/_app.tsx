import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { Link, Outlet, createFileRoute, redirect } from '@tanstack/react-router';

export const Route = createFileRoute('/_app')({
  beforeLoad: () => {
    const session = useAuth.getState().session;
    if (!session) throw redirect({ to: '/login' });
  },
  component: AppLayout,
});

function AppLayout() {
  const user = useAuth((s) => s.user);
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between p-4">
          <Link to="/dashboard" className="font-bold">
            Eagles Hunt
          </Link>
          <div className="flex items-center gap-3 text-sm">
            <span className="text-zinc-600">{user?.email}</span>
            <button
              type="button"
              className="rounded border px-3 py-1"
              onClick={async () => {
                await supabase.auth.signOut();
                window.location.assign('/');
              }}
            >
              Log out
            </button>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
}
