CREATE TABLE public.release_reminders (
 user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 tmdb_id integer NOT NULL CHECK (tmdb_id > 0),
 release_date date NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY (user_id, tmdb_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.release_reminders TO authenticated;
GRANT ALL ON public.release_reminders TO service_role;
ALTER TABLE public.release_reminders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own reminders" ON public.release_reminders FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Insert own reminders" ON public.release_reminders FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Update own reminders" ON public.release_reminders FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Delete own reminders" ON public.release_reminders FOR DELETE TO authenticated USING (auth.uid() = user_id);
CREATE INDEX release_reminders_user_date ON public.release_reminders(user_id, release_date);
CREATE TABLE public.tmdb_releases_cache (
 locale text PRIMARY KEY CHECK (locale IN ('pt-BR','en','es')),
 titles jsonb NOT NULL DEFAULT '[]'::jsonb,
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.tmdb_releases_cache TO service_role;
ALTER TABLE public.tmdb_releases_cache ENABLE ROW LEVEL SECURITY;
