-- Séries populares viram séries brasileiras e entra a fileira de filmes brasileiros.
ALTER TABLE public.tmdb_catalog_cache DROP CONSTRAINT IF EXISTS tmdb_catalog_cache_section_check;
ALTER TABLE public.tmdb_catalog_cache ADD CONSTRAINT tmdb_catalog_cache_section_check CHECK (section = ANY (ARRAY['cinema','trending','series','top_movies','top_tv','br_movies']));
DELETE FROM public.tmdb_catalog_cache WHERE section = 'series';
