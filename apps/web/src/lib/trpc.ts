import type { AppRouter } from '@eh/api/router';
import { createTRPCReact, httpBatchLink } from '@trpc/react-query';
import { supabase } from './supabase';

export const trpc = createTRPCReact<AppRouter>();

const apiUrl = import.meta.env.VITE_API_URL as string;
if (!apiUrl) throw new Error('Missing VITE_API_URL');

export function createTrpcClient() {
  return trpc.createClient({
    links: [
      httpBatchLink({
        url: `${apiUrl}/trpc`,
        async headers() {
          const { data } = await supabase.auth.getSession();
          const token = data.session?.access_token;
          return token ? { Authorization: `Bearer ${token}` } : {};
        },
      }),
    ],
  });
}
