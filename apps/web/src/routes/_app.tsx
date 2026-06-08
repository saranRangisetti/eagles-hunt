import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { useTheme } from '@/lib/theme';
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
    <div className="flex min-h-screen flex-col bg-[var(--bg)]">
      <header className="sticky top-0 z-40 border-b border-[var(--rule)] bg-[color-mix(in_oklab,var(--bg)_80%,transparent)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 md:px-10">
          <div className="flex items-center gap-8">
            <Link to="/dashboard" className="font-display text-lg font-semibold text-gold-gradient">
              Eagles Hunt
            </Link>
            <nav className="hidden items-center gap-6 text-sm md:flex">
              <Link
                to="/dashboard"
                className="link-underline"
                activeProps={{
                  style: { color: 'var(--gold-soft)', textDecorationColor: 'var(--gold)' },
                }}
              >
                Résumés
              </Link>
              <Link
                to="/jobs"
                className="link-underline"
                activeProps={{
                  style: { color: 'var(--gold-soft)', textDecorationColor: 'var(--gold)' },
                }}
              >
                Jobs
              </Link>
              <Link
                to="/saved"
                className="link-underline"
                activeProps={{
                  style: { color: 'var(--gold-soft)', textDecorationColor: 'var(--gold)' },
                }}
              >
                Saved
              </Link>
            </nav>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <ThemeToggle />
            <span className="hidden font-mono-tab text-xs uppercase tracking-widest text-[var(--text-3)] md:inline">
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

function ThemeToggle() {
  const theme = useTheme((s) => s.theme);
  const toggle = useTheme((s) => s.toggle);
  return (
    <button
      type="button"
      onClick={toggle}
      className="rounded-full border border-[var(--rule)] bg-[var(--surface)] px-3 py-1.5 font-mono-tab text-xs uppercase tracking-widest text-[var(--text-2)] transition-colors hover:border-[var(--rule-strong)]"
      aria-label="Toggle theme"
    >
      {theme === 'dark' ? '☾ Dark' : '☀ Light'}
    </button>
  );
}
