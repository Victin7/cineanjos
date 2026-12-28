import { z } from 'zod';
import type { Title } from './types';
import { providerLocale, resolveLocale } from './locale';

export const requestSchema = z.object({
  kind: z.enum(['home', 'search', 'detail']),
  query: z.string().trim().max(120).optional(),
  id: z.number().int().positive().optional(),
  type: z.enum(['movie', 'tv']).optional(),
  section: z.enum(['cinema', 'trending', 'series']).optional(),
  locale: z.enum(['pt-BR', 'en', 'es']).optional(),
}).refine(v => v.kind !== 'detail' || (v.id !== undefined && v.type !== undefined), 'Título inválido');
export type CatalogRequest = z.infer<typeof requestSchema>;
export type CatalogResult = { titles: Title[]; error: string | null };
export const HOME_CACHE_MS = 60 * 60 * 1000;
export const DETAIL_CACHE_MS = 24 * HOME_CACHE_MS;
export function cacheFresh(updatedAt: string, ttl: number, now = Date.now()) {
  const age = now - Date.parse(updatedAt);
  return age >= 0 && age < ttl;
}
export function tmdbRequest(data: CatalogRequest, key: string) {
  let path = 'trending/all/week';
  if (data.kind === 'search') path = 'search/multi';
  else if (data.kind === 'detail') path = `${data.type}/${data.id}`;
  else if (data.section === 'cinema') path = 'movie/now_playing';
  else if (data.section === 'series') path = 'tv/popular';
  const url = new URL(`https://api.themoviedb.org/3/${path}`);
  url.searchParams.set('language', providerLocale(resolveLocale(data.locale)));
  if (path === 'movie/now_playing' || path === 'search/multi' || path.startsWith('movie/')) url.searchParams.set('region', 'BR');
  if (data.kind === 'search') url.searchParams.set('query', data.query || '');
  if (data.kind === 'detail') url.searchParams.set('append_to_response', 'credits,watch/providers,videos,translations,release_dates');
  const headers: Record<string, string> = {};
  if (key.startsWith('eyJ')) headers['Authorization'] = `Bearer ${key}`;
  else url.searchParams.set('api_key', key);
  return { url, headers };
}
const rawTitle = z.object({
  id: z.number().int().positive(), media_type: z.string().optional(),
  title: z.string().optional(), name: z.string().optional(),
  release_date: z.string().optional(), first_air_date: z.string().optional(),
  poster_path: z.string().nullable().optional(), backdrop_path: z.string().nullable().optional(),
  overview: z.string().optional(), vote_average: z.number().optional(),
}).passthrough();
export function normalizeTitles(payload: unknown, data: CatalogRequest): Title[] {
  const values = data.kind === 'detail' ? [payload] : z.object({ results: z.array(z.unknown()) }).parse(payload).results;
  return values.flatMap(value => {
    const parsed = rawTitle.safeParse(value);
    if (!parsed.success || parsed.data.media_type === 'person') return [];
    const t = parsed.data;
    const media_type = t.media_type === 'tv' || data.type === 'tv' || data.section === 'series' ? 'tv' : 'movie';
    const title = t.title || t.name;
    if (!title) return [];
    return [{ ...t, title, media_type, year: Number((t.release_date || t.first_air_date || '').slice(0, 4)),
      poster_path: t.poster_path || null, backdrop_path: t.backdrop_path || null,
      overview: t.overview || '', vote_average: t.vote_average || 0 } as Title];
  });
}