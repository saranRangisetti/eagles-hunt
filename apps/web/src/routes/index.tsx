import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/')({
  component: () => (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="text-3xl font-bold">Eagles Hunt</h1>
      <p className="mt-2 text-zinc-600">Build, edit, and export your resume.</p>
      <div className="mt-6 flex gap-3">
        <a href="/login" className="rounded bg-zinc-900 px-4 py-2 text-white">
          Log in
        </a>
        <a href="/signup" className="rounded border px-4 py-2">
          Sign up
        </a>
      </div>
    </main>
  ),
});
