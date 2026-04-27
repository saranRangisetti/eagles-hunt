-- Bucket for user-uploaded resume files (PDFs/DOCXs awaiting parse)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'imports',
  'imports',
  false,
  5242880, -- 5 MB
  ARRAY['application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document']
)
ON CONFLICT (id) DO NOTHING;

-- Bucket for generated PDF exports
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('exports', 'exports', false, 5242880)
ON CONFLICT (id) DO NOTHING;

-- RLS on storage.objects: users can only read/write paths starting with their user_id
CREATE POLICY "imports user-owned"
  ON storage.objects FOR ALL
  USING (
    bucket_id = 'imports'
    AND (auth.uid()::text = (storage.foldername(name))[1])
  )
  WITH CHECK (
    bucket_id = 'imports'
    AND (auth.uid()::text = (storage.foldername(name))[1])
  );

CREATE POLICY "exports user-owned"
  ON storage.objects FOR ALL
  USING (
    bucket_id = 'exports'
    AND (auth.uid()::text = (storage.foldername(name))[1])
  )
  WITH CHECK (
    bucket_id = 'exports'
    AND (auth.uid()::text = (storage.foldername(name))[1])
  );
