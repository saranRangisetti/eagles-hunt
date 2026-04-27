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
    <div className="mx-auto max-w-xl p-8">
      <h1 className="text-2xl font-bold">Import a resume</h1>
      <p className="mt-2 text-zinc-600">PDF or DOCX, up to 5 MB.</p>

      <label
        className="mt-6 flex h-48 cursor-pointer flex-col items-center justify-center rounded border-2 border-dashed bg-white"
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
        <p className="text-zinc-700">{busy ? 'Working…' : 'Click or drag a PDF / DOCX here'}</p>
        <p className="mt-1 text-xs text-zinc-500">Up to 5 MB</p>
      </label>
    </div>
  );
}
