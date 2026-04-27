import { Link, createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/')({
  component: () => (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="text-3xl font-bold">Eagles Hunt</h1>
      <p className="mt-2 text-zinc-600">Build, edit, and export your resume.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link to="/login" className="rounded bg-zinc-900 px-4 py-2 text-white">
          Log in
        </Link>
        <Link to="/signup" className="rounded border px-4 py-2">
          Sign up
        </Link>
        <Link to="/demo" className="rounded border px-4 py-2">
          View template demo
        </Link>
      </div>
      <p className="mt-6 text-sm text-zinc-500">
        Note: log in / sign up requires Supabase running locally (Docker not yet installed). Try the
        template demo to preview the resume layouts.
      </p>
    </main>
  ),
});
