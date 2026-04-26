import { createClient } from '@supabase/supabase-js';
import { env } from '../env';

const admin = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

export async function createSignedUploadUrl(
  bucket: 'imports' | 'exports',
  path: string,
): Promise<{ uploadUrl: string; token: string }> {
  const { data, error } = await admin.storage.from(bucket).createSignedUploadUrl(path);
  if (error || !data) throw new Error(`Failed to create signed upload URL: ${error?.message}`);
  return { uploadUrl: data.signedUrl, token: data.token };
}

export async function createSignedDownloadUrl(
  bucket: 'imports' | 'exports',
  path: string,
  expiresInSeconds: number,
): Promise<string> {
  const { data, error } = await admin.storage.from(bucket).createSignedUrl(path, expiresInSeconds);
  if (error || !data) throw new Error(`Failed to create signed download URL: ${error?.message}`);
  return data.signedUrl;
}

export async function downloadObject(
  bucket: 'imports' | 'exports',
  path: string,
): Promise<Uint8Array> {
  const { data, error } = await admin.storage.from(bucket).download(path);
  if (error || !data) throw new Error(`Failed to download ${bucket}/${path}: ${error?.message}`);
  return new Uint8Array(await data.arrayBuffer());
}

export async function uploadObject(
  bucket: 'imports' | 'exports',
  path: string,
  bytes: Uint8Array,
  contentType: string,
): Promise<void> {
  const { error } = await admin.storage.from(bucket).upload(path, bytes, {
    contentType,
    upsert: true,
  });
  if (error) throw new Error(`Failed to upload ${bucket}/${path}: ${error.message}`);
}
