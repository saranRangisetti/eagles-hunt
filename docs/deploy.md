# Deployment

## Supabase (production project)

1. Create project at https://supabase.com.
2. Run all `infra/supabase/migrations/*.sql` against prod DB (CI does this on merge to main via the deploy workflow).
3. Enable Google OAuth provider with prod redirect URL `https://YOUR_DOMAIN.vercel.app/auth/callback`.
4. Create the `imports` and `exports` storage buckets via migration `0002_storage_buckets.sql`.

## Railway (apps/api)

1. New project → Deploy from GitHub repo `eagles-hunt`.
2. Settings → Build → "Use Dockerfile" → `apps/api/Dockerfile`.
3. Add environment variables:
   - `NODE_ENV=production`
   - `PORT=4000`
   - `SUPABASE_URL` / `SUPABASE_ANON_KEY` / `SUPABASE_SERVICE_ROLE_KEY` / `SUPABASE_JWT_SECRET`
   - `DATABASE_URL` (Supabase prod direct connection string)
   - `SENTRY_DSN` (optional)
4. Add a custom domain (`api.YOUR_DOMAIN.com`).
5. Confirm `/health` returns 200.

## Vercel (apps/web)

1. Import GitHub repo `eagles-hunt`.
2. Set root directory to `apps/web`.
3. Build command: `pnpm --filter @eh/templates build:css && pnpm --filter @eh/web build`.
4. Output directory: `apps/web/dist`.
5. Add env vars: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_API_URL=https://api.YOUR_DOMAIN.com`, optional `VITE_SENTRY_DSN`, `VITE_POSTHOG_KEY`.

## Cloudflare DNS

- Apex/`www`: CNAME → Vercel.
- `api`: CNAME → Railway.

## Sentry, PostHog, BetterStack

- Create projects, copy DSN/keys into Vercel + Railway env.
- BetterStack monitor: `https://api.YOUR_DOMAIN.com/health` every 60s.

## Cron — old export retention

Add a `pg_cron` job in Supabase SQL editor:

```sql
SELECT cron.schedule(
  'prune_old_exports',
  '0 3 * * *',
  $$
  DELETE FROM storage.objects
  WHERE bucket_id = 'exports'
    AND (
      SELECT COUNT(*) FROM storage.objects o2
      WHERE o2.bucket_id = 'exports'
        AND o2.name LIKE substring(storage.objects.name from 1 for 36) || '%'
        AND o2.created_at >= storage.objects.created_at
    ) > 10
  $$
);
```
