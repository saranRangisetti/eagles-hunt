import { Preview } from '@/features/editor/Preview';
import { SectionForms } from '@/features/editor/SectionForms';
import { trpc } from '@/lib/trpc';
import { useDebounced } from '@/lib/use-debounced';
import { ResumeContent, TemplateId } from '@eh/schema';
import { zodResolver } from '@hookform/resolvers/zod';
import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useRef } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

export const Route = createFileRoute('/_app/editor/$id')({
  component: EditorPage,
});

function EditorPage() {
  const { id } = Route.useParams();
  const query = trpc.resume.getById.useQuery({ id });
  // Autosave mutation: do NOT invalidate the query — we already hold the latest content,
  // and refetching would trigger form.reset → useWatch → a new debounced value → another save → loop.
  const update = trpc.resume.update.useMutation({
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
    defaultValues: {
      contact: { fullName: '', email: '', phone: '', location: '', links: [] },
      summary: '',
      experience: [],
      education: [],
      skills: [],
      projects: [],
      certifications: [],
    },
  });

  // Reset form ONCE when initial data arrives. Subsequent data changes (e.g., from
  // template-change refetches) must not re-reset, or we'd clobber unsaved edits.
  const initialized = useRef(false);
  useEffect(() => {
    if (query.data && !initialized.current) {
      form.reset(query.data.content);
      initialized.current = true;
    }
  }, [query.data, form]);

  const watched = useWatch({ control: form.control });
  const debouncedContent = useDebounced(watched as ResumeContent | undefined, 800);

  const updateMutate = update.mutate;
  useEffect(() => {
    if (!debouncedContent || !initialized.current) return;
    const valid = ResumeContent.safeParse(debouncedContent);
    if (!valid.success) return;
    updateMutate({ id, content: valid.data });
  }, [debouncedContent, id, updateMutate]);

  const template = (query.data?.template ?? 'modern') as 'modern' | 'classic';

  if (query.isLoading || !query.data) {
    return <p className="p-8 font-mono-tab text-sm text-[var(--muted)]">Loading…</p>;
  }

  return (
    <div className="grid h-[calc(100vh-89px)] grid-cols-1 lg:grid-cols-[1fr_1fr]">
      {/* Left: form */}
      <section className="overflow-y-auto border-r border-[var(--rule)] bg-[var(--paper)]">
        <div className="sticky top-0 z-10 border-b border-[var(--rule)] bg-[var(--paper)] px-8 py-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="eyebrow mb-1">§ Editing</p>
              <h2 className="font-display text-2xl">{query.data.title}</h2>
            </div>
            <div className="flex items-center gap-3">
              <select
                className="border border-[var(--rule)] bg-transparent px-3 py-2 font-mono-tab text-xs uppercase tracking-widest text-[var(--ink)] focus:border-[var(--ink)] focus:outline-none"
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
                className="btn-primary"
              >
                {generatePdf.isPending ? '…' : 'Export PDF →'}
              </button>
            </div>
          </div>
        </div>
        <div className="p-8">
          <SectionForms
            register={form.register}
            control={form.control}
            setValue={form.setValue}
            watch={form.watch}
          />
        </div>
      </section>

      {/* Right: preview */}
      <section className="overflow-y-auto bg-[var(--paper-2)] p-8">
        {watched?.contact && (
          <div className="mx-auto max-w-[8.5in] origin-top scale-[0.85] shadow-[0_2px_8px_rgba(28,25,23,0.06)]">
            <Preview template={template} content={watched as ResumeContent} />
          </div>
        )}
      </section>
    </div>
  );
}
