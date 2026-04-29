import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/_app/jobs/$id')({
  component: () => <div className="p-8 font-display text-2xl">Job detail coming next.</div>,
});
