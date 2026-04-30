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
  const [dragOver, setDragOver] = useState(false);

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
      <span className="chip" data-color="pink">
        § Import
      </span>
      <h1 className="font-display mt-4 text-balance text-5xl font-semibold leading-tight">
        Bring your existing <span className="gradient-text">résumé.</span>
      </h1>
      <p className="mt-6 max-w-lg text-lg leading-relaxed text-[var(--text-2)]">
        We'll parse your PDF or DOCX into structured fields. Anything we can't read, you'll fill in
        by hand — fields are clearly marked.
      </p>

      <label
        className={`glass mt-12 flex h-64 cursor-pointer flex-col items-center justify-center transition-all ${
          dragOver
            ? 'border-[var(--violet)] bg-[color-mix(in_oklab,var(--violet)_5%,var(--surface))]'
            : 'border-dashed'
        }`}
        style={
          dragOver
            ? { borderColor: 'var(--violet)', borderWidth: '2px', borderStyle: 'solid' }
            : { borderStyle: 'dashed', borderWidth: '2px', borderColor: 'var(--rule)' }
        }
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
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
        <div className="text-center">
          <p className="font-display text-2xl font-semibold">
            {busy ? 'Reading…' : 'Click or drag a PDF / DOCX here'}
          </p>
          <p className="mt-3 font-mono-tab text-xs uppercase tracking-widest text-[var(--text-3)]">
            PDF or DOCX · up to 5 MB
          </p>
          {!busy && (
            <p className="mt-4">
              <span className="btn-primary" style={{ pointerEvents: 'none' }}>
                Browse files
              </span>
            </p>
          )}
        </div>
      </label>
    </div>
  );
}
