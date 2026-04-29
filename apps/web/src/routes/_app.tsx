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
      <header className="border-b border-[var(--rule)]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6 md:px-12">
          <div className="flex items-center gap-10">
            <Link to="/dashboard" className="font-display text-lg italic">
              Eagles Hunt
            </Link>
            <nav className="hidden items-center gap-6 text-sm md:flex">
              <Link
                to="/dashboard"
                className="link-underline"
                activeProps={{ style: { textDecorationColor: 'var(--terracotta)' } }}
              >
                Résumés
              </Link>
              <Link
                to="/jobs"
                className="link-underline"
                activeProps={{ style: { textDecorationColor: 'var(--terracotta)' } }}
              >
                Jobs
              </Link>
              <Link
                to="/saved"
                className="link-underline"
                activeProps={{ style: { textDecorationColor: 'var(--terracotta)' } }}
              >
                Saved
              </Link>
            </nav>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <span className="hidden font-mono-tab text-xs uppercase tracking-widest text-[var(--muted)] md:inline">
              {user?.email}
            </span>
            <button
              type="button"
              className="link-underline"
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
