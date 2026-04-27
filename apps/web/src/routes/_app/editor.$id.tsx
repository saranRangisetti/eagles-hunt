import { Preview } from '@/features/editor/Preview';
import { SectionForms } from '@/features/editor/SectionForms';
import { trpc } from '@/lib/trpc';
import { useDebounced } from '@/lib/use-debounced';
import { ResumeContent, TemplateId } from '@eh/schema';
import { zodResolver } from '@hookform/resolvers/zod';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

export const Route = createFileRoute('/_app/editor/$id')({
  component: EditorPage,
});

function EditorPage() {
  const { id } = Route.useParams();
  const _navigate = useNavigate();
  const utils = trpc.useUtils();
  const query = trpc.resume.getById.useQuery({ id });
  const update = trpc.resume.update.useMutation({
    onSuccess: () => utils.resume.getById.invalidate({ id }),
    onError: (e) => toast.error(e.message),
  });
  const generatePdf = trpc.export.generatePdf.useMutation({
    onSuccess: ({ downloadUrl }) => {
      window.location.href = downloadUrl;
    },
    onError: (e) => toast.error(e.message),
  });

  const form = useForm<ResumeContent>({
    resolver: zodResolver(ResumeContent),
  });

  useEffect(() => {
    if (query.data) form.reset(query.data.content);
  }, [query.data, form]);

  const watched = useWatch({ control: form.control });
  const debouncedContent = useDebounced(watched as ResumeContent | undefined, 800);

  useEffect(() => {
    if (!debouncedContent || !query.data) return;
    const valid = ResumeContent.safeParse(debouncedContent);
    if (!valid.success) return;
    update.mutate({ id, content: valid.data });
  }, [debouncedContent, id, query.data, update]);

  const template = (query.data?.template ?? 'modern') as 'modern' | 'classic';

  if (query.isLoading || !query.data) {
    return <p className="p-8">Loading…</p>;
  }

  return (
    <div className="grid h-[calc(100vh-65px)] grid-cols-2 gap-6 p-6">
      <section className="overflow-y-auto rounded border bg-white p-4">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold">{query.data.title}</h2>
          <div className="flex items-center gap-2">
            <select
              className="rounded border px-2 py-1"
              value={template}
              onChange={(e) => update.mutate({ id, template: TemplateId.parse(e.target.value) })}
            >
              <option value="modern">Modern</option>
              <option value="classic">Classic</option>
            </select>
            <button
              type="button"
              onClick={() => generatePdf.mutate({ resumeId: id })}
              disabled={generatePdf.isPending}
              className="rounded bg-zinc-900 px-3 py-1 text-white disabled:opacity-50"
            >
              {generatePdf.isPending ? 'Generating…' : 'Export PDF'}
            </button>
          </div>
        </div>
        <SectionForms
          register={form.register}
          control={form.control}
          setValue={form.setValue}
          watch={form.watch}
        />
      </section>

      <section className="overflow-y-auto rounded border bg-zinc-100 p-4">
        {watched && <Preview template={template} content={watched as ResumeContent} />}
      </section>
    </div>
  );
}
