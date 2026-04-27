import { type SupabaseClient, createClient } from '@supabase/supabase-js';
import { signTestJwt } from '../auth/jwt-test.js';
import { env } from '../env.js';

export async function clientForUser(userId: string): Promise<SupabaseClient> {
  // Insert auth user via service role first (idempotent)
  const admin = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false },
  });
  await admin.auth.admin
    .createUser({
      id: userId,
      email: `${userId}@example.com`,
      password: 'test-password-1234',
      email_confirm: true,
    })
    .catch(() => {
      /* ignore if exists */
    });

  const token = await signTestJwt({ sub: userId });
  return createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
    auth: { persistSession: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
}
