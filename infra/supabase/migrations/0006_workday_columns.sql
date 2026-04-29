ALTER TABLE public.companies
  ADD COLUMN IF NOT EXISTS wd_tenant text,
  ADD COLUMN IF NOT EXISTS wd_cluster text,
  ADD COLUMN IF NOT EXISTS wd_site text;
