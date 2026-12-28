import type { Json } from '@/integrations/supabase/types';
import { cacheFresh, DETAIL_CACHE_MS, HOME_CACHE_MS, normalizeTitles, tmdbRequest, type CatalogRequest, type CatalogResult } from './tmdb';
import { resolveLocale } from './locale';
import { translateTexts } from './translate.server';
import type { Title } from './types';
import {brazilReleaseDate} from './releases';

type LocalizedEntry = { titles: Title[]; updated_at: string };
type LocalizedDetail = { details: Title; updated_at: string };
type TmdbTranslation = { iso_639_1?: string; iso_3166_1?: string; data?: { overview?: string; name?: string; title?: string } };

// TMDB's own translations first; for pt-BR accept pt-PT as a reserve.
function translatedOverview(payload: unknown, locale: string): string {
  const list = (payload as { translations?: { translations?: TmdbTranslation[] } })?.translations?.translations;
  if (!Array.isArray(list)) return '';
  const lang = locale === 'en' ? 'en' : locale === 'es' ? 'es' : 'pt';
  const match = list.find(tr => tr.iso_639_1 === lang && tr.data?.overview?.trim());
  return match?.data?.overview?.trim() || '';
}

function sourceOverview(payload: unknown): string {
  const list = (payload as { translations?: { translations?: TmdbTranslation[] } })?.translations?.translations;
  if (!Array.isArray(list)) return '';
  const english = list.find(tr => tr.iso_639_1 === 'en' && tr.data?.overview?.trim());
  const any = list.find(tr => tr.data?.overview?.trim());
  return (english || any)?.data?.overview?.trim() || '';
}

export async function fetchCatalog(data: CatalogRequest, credential: string | undefined): Promise<CatalogResult> {
  const key = credential?.trim();
  if (!key) return { titles: [], error: 'O catálogo está temporariamente indisponível. A conexão com o TMDB ainda não foi configurada.' };
  const locale = resolveLocale(data.locale);
  try {
    // Only validated, authoritative provider data reaches the privileged cache writer.
    const { supabaseAdmin: db } = await import('@/integrations/supabase/client.server');
    const section = data.section || 'trending';
    if (data.kind === 'home') {
      const { data: row } = await db.from('tmdb_catalog_cache').select('titles,updated_at,localized_entries').eq('section', section).maybeSingle();
      const localized = (row?.localized_entries as Record<string, LocalizedEntry> | null)?.[locale];
      if (localized && cacheFresh(localized.updated_at, HOME_CACHE_MS)) return { titles: localized.titles, error: null };
      // Legacy pt-BR cache keeps serving the default locale until a localized entry exists.
      if (locale === 'pt-BR' && row && cacheFresh(row.updated_at, HOME_CACHE_MS)) return { titles: row.titles as unknown as Title[], error: null };
    }
    if (data.kind === 'detail') {
      const { data: row } = await db.from('titles').select('details,updated_at,localized_details').eq('tmdb_id', data.id || 0).eq('media_type', data.type || 'movie').maybeSingle();
      const localized = (row?.localized_details as Record<string, LocalizedDetail> | null)?.[locale];
      if (localized?.details && (data.type !== 'movie' || localized.details.br_release_date !== undefined) && cacheFresh(localized.updated_at, DETAIL_CACHE_MS)) return { titles: [localized.details], error: null };
      if (locale === 'pt-BR' && row?.details && data.type !== 'movie' && cacheFresh(row.updated_at, DETAIL_CACHE_MS)) return { titles: [row.details as unknown as Title], error: null };
    }
    const { url, headers } = tmdbRequest({ ...data, locale }, key);
    const response = await fetch(url, { headers, signal: AbortSignal.timeout(12000) });
    if (!response.ok) return { titles: [], error: response.status === 404 ? 'Título não encontrado no TMDB.' : 'Não foi possível consultar o TMDB agora. Tente novamente em alguns instantes.' };
    const payload = await response.json();
    const titles = normalizeTitles(payload, data);
    const updatedAt = new Date().toISOString();
    if(data.kind === 'detail' && data.type === 'movie' && titles[0]) titles[0].br_release_date=brazilReleaseDate((payload as {release_dates?:unknown}).release_dates);
    if (data.kind === 'detail' && titles[0] && !titles[0].overview.trim()) {
      // 1) TMDB's own translations (pt-PT accepted for pt-BR); 2) AI (Vercel AI Gateway) with cache.
      let overview = translatedOverview(payload, locale);
      let auto = false;
      if (!overview) {
        const source = sourceOverview(payload);
        if (source) {
          const [translated] = await translateTexts([source], locale);
          if (translated) { overview = translated; auto = true; }
        }
      }
      if (overview) titles[0] = { ...titles[0], overview, ...(auto ? { auto_translated: true } : {}) };
    }
    if (titles.length) {
      const { error } = await db.from('titles').upsert(titles.map(t => ({
        tmdb_id: t.id, media_type: t.media_type, title: t.title, poster_path: t.poster_path,
        backdrop_path: t.backdrop_path, year: t.year || null, genres: (t.genres || []) as Json, overview: t.overview,
        ...(data.kind === 'detail' ? { details: JSON.parse(JSON.stringify(t)) as Json, updated_at: updatedAt } : {}),
      })), { onConflict: 'tmdb_id,media_type' });
      if (error) return { titles, error: 'Os títulos foram carregados, mas não foi possível salvá-los. Tente novamente antes de registrar ou adicionar à watchlist.' };
    }
    if (data.kind === 'detail' && titles[0]) {
      const { data: row } = await db.from('titles').select('localized_details').eq('tmdb_id', titles[0].id).eq('media_type', data.type || 'movie').maybeSingle();
      const entries = { ...((row?.localized_details as Record<string, LocalizedDetail> | null) || {}), [locale]: { details: titles[0], updated_at: updatedAt } };
      await db.from('titles').update({ localized_details: JSON.parse(JSON.stringify(entries)) as Json }).eq('tmdb_id', titles[0].id).eq('media_type', data.type || 'movie');
    }
    if (data.kind === 'home') {
      const { data: row } = await db.from('tmdb_catalog_cache').select('localized_entries').eq('section', section).maybeSingle();
      const entries = { ...((row?.localized_entries as Record<string, LocalizedEntry> | null) || {}), [locale]: { titles, updated_at: updatedAt } };
      const { error } = await db.from('tmdb_catalog_cache').upsert({ section, titles: JSON.parse(JSON.stringify(titles)) as Json, localized_entries: JSON.parse(JSON.stringify(entries)) as Json, updated_at: updatedAt });
      if (error) console.error('Não foi possível atualizar o cache da home.');
    }
    return { titles, error: null };
  } catch {
    return { titles: [], error: 'Não foi possível carregar o catálogo agora. Tente novamente em alguns instantes.' };
  }
}
