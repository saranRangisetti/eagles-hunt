-- ============================================================================
-- Full-text search trigger on jobs.search_vec
-- ============================================================================
CREATE OR REPLACE FUNCTION public.jobs_update_search_vec()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.search_vec :=
    setweight(to_tsvector('english', coalesce(NEW.title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(NEW.location, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(NEW.description, '')), 'C');
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS jobs_search_vec_trigger ON public.jobs;
CREATE TRIGGER jobs_search_vec_trigger
  BEFORE INSERT OR UPDATE OF title, location, description ON public.jobs
  FOR EACH ROW
  EXECUTE FUNCTION public.jobs_update_search_vec();

-- ============================================================================
-- Touch updated_at on user_jobs
-- ============================================================================
DROP TRIGGER IF EXISTS user_jobs_touch_updated_at ON public.user_jobs;
CREATE TRIGGER user_jobs_touch_updated_at
  BEFORE UPDATE ON public.user_jobs
  FOR EACH ROW
  EXECUTE FUNCTION public.touch_updated_at();

-- ============================================================================
-- Unique constraints
-- ============================================================================
-- Note: user_jobs already has a btree index "user_jobs_user_job_unique" from 0003.
-- We use a different constraint name to avoid naming collision with that index.
ALTER TABLE public.jobs ADD CONSTRAINT jobs_source_external_unique UNIQUE (source, external_id);
ALTER TABLE public.user_jobs ADD CONSTRAINT user_jobs_user_job_uniq UNIQUE (user_id, job_id);

-- ============================================================================
-- RLS
-- ============================================================================
-- companies + jobs: world-readable (anyone authenticated can browse), no writes from users
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jobs      ENABLE ROW LEVEL SECURITY;

CREATE POLICY "companies authenticated read"
  ON public.companies FOR SELECT
  USING (auth.role() = 'authenticated');

CREATE POLICY "jobs authenticated read"
  ON public.jobs FOR SELECT
  USING (auth.role() = 'authenticated');

-- user_jobs + job_searches: user owns their rows
ALTER TABLE public.user_jobs     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_searches  ENABLE ROW LEVEL SECURITY;

CREATE POLICY "user_jobs self access"
  ON public.user_jobs FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "job_searches self access"
  ON public.job_searches FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
