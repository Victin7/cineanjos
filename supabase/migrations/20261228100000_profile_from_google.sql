-- Contas criadas pelo Google não trazem username: gera um a partir do nome/e-mail,
-- garante que seja único e aproveita nome e foto do Google.
CREATE OR REPLACE FUNCTION public.create_profile()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
DECLARE
  meta jsonb := coalesce(NEW.raw_user_meta_data, '{}'::jsonb);
  wanted text := lower(meta->>'username');
  base text;
  candidate text;
  tries int := 0;
BEGIN
  IF wanted IS NOT NULL AND wanted ~ '^[a-z0-9_]{3,24}$' AND NOT EXISTS (SELECT 1 FROM profiles WHERE username = wanted) THEN
    candidate := wanted;
  ELSE
    base := lower(coalesce(nullif(wanted, ''), split_part(coalesce(NEW.email, ''), '@', 1), 'cinefilo'));
    base := translate(base, 'áàâãäéèêëíìîïóòôõöúùûüçñ', 'aaaaaeeeeiiiiooooouuuucn');
    base := regexp_replace(base, '[^a-z0-9_]+', '_', 'g');
    base := trim(both '_' from base);
    IF length(base) < 3 THEN base := 'cinefilo'; END IF;
    base := left(base, 19);
    candidate := base;
    WHILE EXISTS (SELECT 1 FROM profiles WHERE username = candidate) AND tries < 20 LOOP
      candidate := base || '_' || lpad((floor(random() * 10000))::int::text, 4, '0');
      tries := tries + 1;
    END LOOP;
  END IF;
  INSERT INTO public.profiles(id, username, display_name, avatar_url)
  VALUES (
    NEW.id,
    candidate,
    left(coalesce(nullif(meta->>'display_name', ''), nullif(meta->>'full_name', ''), nullif(meta->>'name', ''), candidate), 80),
    coalesce(meta->>'avatar_url', meta->>'picture')
  );
  RETURN NEW;
END;
$function$;
REVOKE EXECUTE ON FUNCTION public.create_profile() FROM anon, authenticated, public;
