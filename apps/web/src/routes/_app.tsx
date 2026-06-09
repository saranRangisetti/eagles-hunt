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

function Mark({ size = 26 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 26 26"
      fill="none"
      role="img"
      style={{ width: size, height: size, flex: 'none' }}
    >
      <title>Eagles Hunt</title>
      <rect width="26" height="26" rx="8" fill="#1D1D1F" />
      <path d="M13 7.2 L19.2 18.4 L13 15 L6.8 18.4 Z" fill="#fff" />
    </svg>
  );
}

function AppLayout() {
  const user = useAuth((s) => s.user);
  const activeStyle = { color: 'var(--text)', fontWeight: 600 };
  return (
    <div className="flex min-h-screen flex-col" style={{ background: 'var(--bg)' }}>
      <nav className="nav">
        <div className="nav-in">
          <div className="row" style={{ gap: 28 }}>
            <Link to="/dashboard" className="brand">
              <Mark />
              Eagles Hunt
            </Link>
            <div className="nav-links">
              <Link to="/dashboard" activeProps={{ style: activeStyle }}>
                Résumés
              </Link>
              <Link to="/jobs" activeProps={{ style: activeStyle }}>
                Jobs
              </Link>
              <Link to="/saved" activeProps={{ style: activeStyle }}>
                Saved
              </Link>
            </div>
          </div>
          <div className="row" style={{ gap: 16 }}>
            <span className="hidden md:inline" style={{ fontSize: 13, color: 'var(--text-3)' }}>
              {user?.email}
            </span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={async () => {
                await supabase.auth.signOut();
                window.location.assign('/');
              }}
            >
              Log out
            </button>
          </div>
        </div>
      </nav>
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
}
