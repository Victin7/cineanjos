import { describe, expect, it } from 'vitest';
import { cacheFresh, HOME_CACHE_MS, normalizeTitles, requestSchema, tmdbRequest } from '@/lib/cine/tmdb';

describe('TMDB request rules', () => {
  it('uses Bearer only for tokens beginning with eyJ', () => {
    const token = tmdbRequest({ kind: 'home' }, 'eyJtest-token');
    expect(token.headers['Authorization']).toBe('Bearer eyJtest-token');
    expect(token.url.searchParams.has('api_key')).toBe(false);
  });
  it('uses api_key for v3 credentials regardless of length', () => {
    const key = 'a'.repeat(80);
    const request = tmdbRequest({ kind: 'home' }, key);
    expect(request.url.searchParams.get('api_key')).toBe(key);
    expect(request.headers['Authorization']).toBeUndefined();
  });
  it.each([
    [{ kind: 'home', section: 'cinema' }, '/3/discover/movie'],
    [{ kind: 'home', section: 'top_movies' }, '/3/discover/movie'],
    [{ kind: 'home', section: 'top_tv' }, '/3/discover/tv'],
    [{ kind: 'home', section: 'trending' }, '/3/trending/all/week'],
    [{ kind: 'home', section: 'series' }, '/3/discover/tv'],
    [{ kind: 'home', section: 'br_movies' }, '/3/discover/movie'],
    [{ kind: 'search', query: 'Cidade de Deus' }, '/3/search/multi'],
    [{ kind: 'detail', type: 'movie', id: 550 }, '/3/movie/550'],
    [{ kind: 'detail', type: 'tv', id: 1399 }, '/3/tv/1399'],
  ])('uses the specified endpoint and Portuguese locale for %j', (input, path) => {
    const { url } = tmdbRequest(requestSchema.parse(input), 'test-key');
    expect(url.pathname).toBe(path);
    expect(url.searchParams.get('language')).toBe('pt-BR');
    if (path.includes('/movie/') || path.includes('/search/') || path === '/3/discover/movie') expect(url.searchParams.get('region')).toBe('BR');
    if (path === '/3/search/multi') expect(url.searchParams.get('query')).toBe('Cidade de Deus');
    if (input.kind === 'detail') expect(url.searchParams.get('append_to_response')).toBe('credits,watch/providers,videos,translations,release_dates');
  });
  it('ignores people while preserving movie and television results', () => {
    const results = normalizeTitles({ results: [
      { id: 1, media_type: 'person', name: 'Pessoa' },
      { id: 2, media_type: 'movie', title: 'Filme' },
      { id: 3, media_type: 'tv', name: 'Série' },
    ] }, { kind: 'search' });
    expect(results.map(t => [t.id, t.media_type])).toEqual([[2, 'movie'], [3, 'tv']]);
  });
  it('expires home cache at exactly one hour', () => {
    const now = Date.parse('2026-10-14T12:00:00Z');
    expect(HOME_CACHE_MS).toBe(3600000);
    expect(cacheFresh('2026-10-14T11:00:00Z', HOME_CACHE_MS, now)).toBe(false);
    expect(cacheFresh('2026-10-14T11:00:01Z', HOME_CACHE_MS, now)).toBe(true);
  });
  it('preserves the Brazilian provider block independently of other countries', () => {
    const result = normalizeTitles({ id: 550, title: 'Filme', 'watch/providers': { results: {
      BR: { link: 'https://www.themoviedb.org/movie/550/watch?locale=BR', flatrate: [{ provider_id: 8, provider_name: 'Netflix', logo_path: '/netflix.jpg' }] },
      US: { link: 'https://www.themoviedb.org/movie/550/watch?locale=US' },
    } } }, { kind: 'detail', type: 'movie', id: 550 });
    expect(result[0]?.['watch/providers']?.results.BR?.flatrate?.[0]?.provider_name).toBe('Netflix');
    expect(result[0]?.['watch/providers']?.results.BR?.link).toContain('locale=BR');
  });
});
describe('Em cartaz', () => {
  it('pede só lançamentos nos cinemas do Brasil nas últimas semanas', () => {
    const now = Date.parse('2026-12-28T15:00:00Z');
    const { url } = tmdbRequest({ kind: 'home', section: 'cinema' }, 'k', now);
    expect(url.searchParams.get('region')).toBe('BR');
    expect(url.searchParams.get('with_release_type')).toBe('3|2');
    expect(url.searchParams.get('release_date.gte')).toBe('2026-11-23');
    expect(url.searchParams.get('release_date.lte')).toBe('2026-12-29');
    expect(url.searchParams.get('primary_release_date.gte')).toBe('2026-04-02');
  });
});
describe('Top 10 do Brasil', () => {
  it('ranqueia o que está nos streamings do Brasil', () => {
    const tv = tmdbRequest({ kind: 'home', section: 'top_tv' }, 'k', Date.parse('2026-12-28T15:00:00Z')).url;
    expect(tv.searchParams.get('watch_region')).toBe('BR');
    expect(tv.searchParams.get('air_date.gte')).toBe('2026-11-13');
    const mv = tmdbRequest({ kind: 'home', section: 'top_movies' }, 'k').url;
    expect(mv.searchParams.get('watch_region')).toBe('BR');
    expect(mv.searchParams.get('with_release_type')).toBeNull();
  });
});
describe('Produções brasileiras', () => {
  it('filtra por país de origem Brasil', () => {
    expect(tmdbRequest({ kind: 'home', section: 'series' }, 'k').url.searchParams.get('with_origin_country')).toBe('BR');
    expect(tmdbRequest({ kind: 'home', section: 'br_movies' }, 'k').url.searchParams.get('with_origin_country')).toBe('BR');
  });
});
describe('TMDB locale rules', () => {
  it('uses en-US and es-ES while keeping region BR for now playing', () => {
    expect(tmdbRequest({ kind: 'home', section: 'cinema', locale: 'en' }, 'k').url.searchParams.get('language')).toBe('en-US');
    const es = tmdbRequest({ kind: 'home', section: 'cinema', locale: 'es' }, 'k').url;
    expect(es.searchParams.get('language')).toBe('es-ES');
    expect(es.searchParams.get('region')).toBe('BR');
  });
});
