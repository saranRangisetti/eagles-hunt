import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/_app/import')({
  component: () => (
    <div className="mx-auto max-w-xl p-8">
      <h1 className="text-2xl font-bold">Import a resume</h1>
      <p className="mt-2 text-zinc-600">Coming in the next task — drag-drop upload + parse.</p>
    </div>
  ),
});
