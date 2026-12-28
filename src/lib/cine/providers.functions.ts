import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { normalizeTitles, type CatalogRequest } from './tmdb';
import { providerLocale, resolveLocale } from './locale';
import type { Title } from './types';

/** Main streaming services in Brazil (TMDB provider ids), in display order. */
export const BR_SERVICES = [8, 119, 337, 1899, 307, 350, 531, 283, 619, 167] as const;
export interface Service { id: number; name: string; logo: string }

async function tmdb(path: string, params: Record<string, string>) {
  const key = process.env['TMDB_API_KEY']?.trim();
  if (!key) throw new Error('TMDB não configurado');
  const url = new URL(`https://api.themoviedb.org/3/${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const headers: Record<string, string> = {};
  if (key.startsWith('eyJ')) headers['Authorization'] = `Bearer ${key}`; else url.searchParams.set('api_key', key);
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`TMDB ${res.status}`);
  return res.json() as Promise<unknown>;
}

export const streamingServices = createServerFn({ method: 'GET' }).handler(async (): Promise<Service[]> => {
  try {
    const raw = z.object({ results: z.array(z.object({ provider_id: z.number(), provider_name: z.string(), logo_path: z.string() })) })
      .parse(await tmdb('watch/providers/movie', { watch_region: 'BR', language: 'pt-BR' }));
    const byId = new Map(raw.results.map(p => [p.provider_id, p]));
    return BR_SERVICES.flatMap(id => { const p = byId.get(id); return p ? [{ id, name: p.provider_name, logo: p.logo_path }] : []; });
  } catch { return []; }
});

export const onMyServices = createServerFn({ method: 'GET' })
  .inputValidator((input: { ids: number[]; locale?: string }) => z.object({ ids: z.array(z.number().int().positive()).min(1).max(12), locale: z.string().optional() }).parse(input))
  .handler(async ({ data }): Promise<Title[]> => {
    const language = providerLocale(resolveLocale(data.locale));
    const params = { watch_region: 'BR', with_watch_providers: data.ids.join('|'), with_watch_monetization_types: 'flatrate', sort_by: 'popularity.desc', language, 'vote_count.gte': '80' };
    try {
      const [movies, shows] = await Promise.all([tmdb('discover/movie', params), tmdb('discover/tv', params)]);
      const m = normalizeTitles(movies, { kind: 'search', type: 'movie' } as CatalogRequest).map(t => ({ ...t, media_type: 'movie' as const }));
      const s = normalizeTitles(shows, { kind: 'search', type: 'tv' } as CatalogRequest).map(t => ({ ...t, media_type: 'tv' as const }));
      const out: Title[] = [];
      for (let i = 0; i < Math.max(m.length, s.length) && out.length < 16; i++) { const a = m[i]; const b = s[i]; if (a) out.push(a); if (b) out.push(b); }
      if (out.length) {
        const { supabaseAdmin: db } = await import('@/integrations/supabase/client.server');
        await db.from('titles').upsert(out.map(t => ({ tmdb_id: t.id, media_type: t.media_type, title: t.title, poster_path: t.poster_path, backdrop_path: t.backdrop_path, year: t.year || null, overview: t.overview })), { onConflict: 'tmdb_id,media_type' });
      }
      return out;
    } catch { return []; }
  });
