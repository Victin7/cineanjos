import { z } from 'zod';
import type { Title } from './types';
import { providerLocale, resolveLocale } from './locale';

export const requestSchema = z.object({
  kind: z.enum(['home', 'search', 'detail']),
  query: z.string().trim().max(120).optional(),
  id: z.number().int().positive().optional(),
  type: z.enum(['movie', 'tv']).optional(),
  section: z.enum(['cinema', 'trending', 'series', 'top_movies', 'top_tv', 'br_movies']).optional(),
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
/** How long a film usually stays in Brazilian cinemas after its BR release. */
export const IN_THEATERS_DAYS = 35;
const isoDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);
export function tmdbRequest(data: CatalogRequest, key: string, now = Date.now()) {
  let path = 'trending/all/week';
  if (data.kind === 'search') path = 'search/multi';
  else if (data.kind === 'detail') path = `${data.type}/${data.id}`;
  // "Em cartaz": only films with a Brazilian theatrical release in the last few weeks, not TMDB's loose now_playing list.
  else if (data.section === 'cinema') path = 'discover/movie';
  // Brazilian productions: series and films made in Brazil, most popular first.
  else if (data.section === 'series') path = 'discover/tv';
  else if (data.section === 'br_movies') path = 'discover/movie';
  // Top 10 do Brasil: TMDB has no per-country chart, so rank what is on Brazilian streaming right now.
  else if (data.section === 'top_movies') path = 'discover/movie';
  else if (data.section === 'top_tv') path = 'discover/tv';
  const url = new URL(`https://api.themoviedb.org/3/${path}`);
  url.searchParams.set('language', providerLocale(resolveLocale(data.locale)));
  if (path === 'discover/movie' || path === 'search/multi' || path.startsWith('movie/')) url.searchParams.set('region', 'BR');
  if (data.section === 'series' || data.section === 'br_movies') {
    url.searchParams.set('with_origin_country', 'BR');
    url.searchParams.set('sort_by', 'popularity.desc');
    url.searchParams.set('include_adult', 'false');
    if (data.section === 'series') { url.searchParams.set('without_genres', '10767|10763'); url.searchParams.set('vote_count.gte', '3'); url.searchParams.set('air_date.gte', isoDay(now - 365 * 86400000)); }
    else { url.searchParams.set('primary_release_date.gte', isoDay(now - 3 * 365 * 86400000)); url.searchParams.set('primary_release_date.lte', isoDay(now)); url.searchParams.set('vote_count.gte', '10'); }
  } else if (data.section === 'top_movies' || data.section === 'top_tv') {
    url.searchParams.set('watch_region', 'BR');
    // Main services Brazilians actually use: Netflix, Prime Video, Disney+, HBO Max, Globoplay, Apple TV, Paramount+.
    url.searchParams.set('with_watch_providers', '8|119|337|1899|307|350|531');
    url.searchParams.set('with_watch_monetization_types', data.section === 'top_tv' ? 'flatrate|free|ads' : 'flatrate|free|ads|rent');
    url.searchParams.set('sort_by', 'popularity.desc');
    url.searchParams.set('include_adult', 'false');
    if (data.section === 'top_movies') { url.searchParams.set('primary_release_date.gte', isoDay(now - 540 * 86400000)); url.searchParams.set('vote_count.gte', '50'); }
    else { url.searchParams.set('air_date.gte', isoDay(now - 45 * 86400000)); url.searchParams.set('vote_count.gte', '30'); url.searchParams.set('without_genres', '10767|10763'); }
  } else if (path === 'discover/movie') {
    url.searchParams.set('with_release_type', '3|2');
    url.searchParams.set('release_date.gte', isoDay(now - IN_THEATERS_DAYS * 86400000));
    url.searchParams.set('release_date.lte', isoDay(now + 86400000));
    // Skips re-releases of old films (e.g. anniversary screenings) that TMDB lists as new BR releases.
    url.searchParams.set('primary_release_date.gte', isoDay(now - 270 * 86400000));
    url.searchParams.set('sort_by', 'popularity.desc');
    url.searchParams.set('include_adult', 'false');
  }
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
    const media_type = t.media_type === 'tv' || data.type === 'tv' || data.section === 'series' || data.section === 'top_tv' ? 'tv' : 'movie';
    const title = t.title || t.name;
    if (!title) return [];
    return [{ ...t, title, media_type, year: Number((t.release_date || t.first_air_date || '').slice(0, 4)),
      poster_path: t.poster_path || null, backdrop_path: t.backdrop_path || null,
      overview: t.overview || '', vote_average: t.vote_average || 0 } as Title];
  });
}