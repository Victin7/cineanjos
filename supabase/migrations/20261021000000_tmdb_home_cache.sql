CREATE TABLE public.tmdb_catalog_cache (
  section text PRIMARY KEY CHECK (section IN ('cinema', 'trending', 'series')),
  titles jsonb NOT NULL DEFAULT '[]'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.tmdb_catalog_cache TO service_role;
ALTER TABLE public.tmdb_catalog_cache ENABLE ROW LEVEL SECURITY;
COMMENT ON TABLE public.tmdb_catalog_cache IS 'Server-managed one-hour cache of authoritative TMDB home responses; no client access.';
