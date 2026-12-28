-- Top 10 de filmes e de séries usam o mesmo cache da home.
ALTER TABLE public.tmdb_catalog_cache DROP CONSTRAINT IF EXISTS tmdb_catalog_cache_section_check;
ALTER TABLE public.tmdb_catalog_cache ADD CONSTRAINT tmdb_catalog_cache_section_check CHECK (section = ANY (ARRAY['cinema','trending','series','top_movies','top_tv']));
-- O "Em cartaz" passou a usar a janela de lançamentos nos cinemas do Brasil: descarta o cache antigo.
DELETE FROM public.tmdb_catalog_cache WHERE section = 'cinema';
