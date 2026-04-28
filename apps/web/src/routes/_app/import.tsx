import { trpc } from '@/lib/trpc';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { toast } from 'sonner';

export const Route = createFileRoute('/_app/import')({
  component: ImportPage,
});

function ImportPage() {
  const navigate = useNavigate();
  const requestUrl = trpc.import.requestUploadUrl.useMutation();
  const parse = trpc.import.parse.useMutation();
  const [busy, setBusy] = useState(false);

  async function onFile(file: File) {
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File must be under 5 MB');
      return;
    }
    setBusy(true);
    try {
      const { uploadUrl, storagePath } = await requestUrl.mutateAsync({
        filename: file.name,
        mimeType: file.type,
      });
      const upload = await fetch(uploadUrl, {
        method: 'PUT',
        headers: { 'Content-Type': file.type, 'x-upsert': 'true' },
        body: file,
      });
      if (!upload.ok) throw new Error(`Upload failed: ${upload.status}`);
      const resume = await parse.mutateAsync({ storagePath });
      toast.success("Imported. Review the editor for any sections we couldn't parse.");
      navigate({ to: '/editor/$id', params: { id: resume.id } });
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-20 md:px-12">
      <p className="eyebrow mb-3">§ Import</p>
      <h1 className="font-display text-balance text-5xl font-medium leading-tight">
        Bring your existing résumé.
      </h1>
      <p className="mt-6 max-w-lg text-lg leading-relaxed text-[var(--ink)]/80">
        We'll parse your PDF or DOCX into structured fields. Anything we can't read, you'll fill in
        by hand — fields are clearly marked.
      </p>

      <label
        className="mt-12 flex h-64 cursor-pointer flex-col items-center justify-center border-2 border-dashed border-[var(--rule)] bg-[var(--paper-2)] transition-colors hover:border-[var(--terracotta)]"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const f = e.dataTransfer.files?.[0];
          if (f) onFile(f);
        }}
      >
        <input
          type="file"
          accept="application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onFile(f);
          }}
        />
        <p className="font-display text-2xl italic">
          {busy ? 'Reading…' : 'Click or drag a PDF / DOCX here'}
        </p>
        <p className="mt-3 font-mono-tab text-xs uppercase tracking-widest text-[var(--muted)]">
          PDF or DOCX · up to 5 MB
        </p>
      </label>
    </div>
  );
}
