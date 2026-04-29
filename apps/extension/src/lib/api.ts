import { getStoredSession } from './storage';

const API_URL = (import.meta.env.VITE_API_URL as string) ?? 'http://localhost:4000';

/**
 * Lightweight tRPC fetcher — extension contexts don't get the full @trpc/client.
 * Calls the procedure as `GET /trpc/<path>?input=<encoded>` for queries,
 * or `POST /trpc/<path>` with JSON body for mutations.
 */
export async function trpcQuery<T>(path: string, input?: unknown): Promise<T> {
  const session = await getStoredSession();
  if (!session) throw new Error('Not signed in');

  const url = new URL(`${API_URL}/trpc/${path}`);
  if (input !== undefined) {
    url.searchParams.set('input', JSON.stringify(input));
  }
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${session.accessToken}` },
  });
  if (!res.ok) {
    throw new Error(`tRPC ${path} failed: ${res.status}`);
  }
  const body = (await res.json()) as { result?: { data?: T }; error?: { message?: string } };
  if (body.error) throw new Error(body.error.message ?? 'tRPC error');
  return body.result!.data!;
}

export async function trpcMutation<T>(path: string, input?: unknown): Promise<T> {
  const session = await getStoredSession();
  if (!session) throw new Error('Not signed in');

  const res = await fetch(`${API_URL}/trpc/${path}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${session.accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(input ?? {}),
  });
  if (!res.ok) throw new Error(`tRPC ${path} failed: ${res.status}`);
  const body = (await res.json()) as { result?: { data?: T }; error?: { message?: string } };
  if (body.error) throw new Error(body.error.message ?? 'tRPC error');
  return body.result!.data!;
}
