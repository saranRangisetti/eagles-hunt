import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/_app/editor/$id')({
  component: () => (
    <div className="mx-auto max-w-5xl p-8">
      <h1 className="text-2xl font-bold">Editor</h1>
      <p className="mt-2 text-zinc-600">
        Coming in the next task — full form editor with live preview.
      </p>
    </div>
  ),
});
