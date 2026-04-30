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
    return <p className="p-8 font-mono-tab text-sm text-[var(--text-3)]">Loading…</p>;
  }

  return (
    <div className="grid h-[calc(100vh-65px)] grid-cols-1 lg:grid-cols-[1fr_1fr]">
      {/* Left: form */}
      <section className="overflow-y-auto border-r border-[var(--rule)] bg-[var(--bg-2)]">
        <div className="sticky top-0 z-10 border-b border-[var(--rule)] bg-[color-mix(in_oklab,var(--bg-2)_90%,transparent)] px-8 py-5 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <div>
              <span className="chip" data-color="violet">
                § Editing
              </span>
              <h2 className="font-display mt-2 text-2xl font-semibold">{query.data.title}</h2>
            </div>
            <div className="flex items-center gap-3">
              <select
                className="field"
                style={{ width: 'auto', padding: '0.5rem 0.75rem' }}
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

      {/* Right: preview — stays paper-white since templates have their own styling */}
      <section className="overflow-y-auto bg-[var(--surface-2)] p-8">
        {watched?.contact && (
          <div className="mx-auto max-w-[8.5in] origin-top scale-[0.85] shadow-[0_4px_24px_rgba(0,0,0,0.4)]">
            <Preview template={template} content={watched as ResumeContent} />
          </div>
        )}
      </section>
    </div>
  );
}
