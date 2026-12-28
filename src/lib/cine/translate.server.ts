// Server-only: AI translation of TMDB catalog text (overviews, episode names).
// Never used for user-written content (reviews, comments).
// Uses the Vercel AI Gateway: on Vercel it authenticates automatically (OIDC);
// locally set AI_GATEWAY_API_KEY. Without either, translation is skipped and the
// original TMDB text is shown.
import { generateText } from 'ai';
import { resolveLocale, type Locale } from './locale';

const TARGETS: Record<Locale, string> = { 'pt-BR': 'Brazilian Portuguese', en: 'English', es: 'Spanish' };
const MODEL = process.env['AI_TRANSLATION_MODEL'] || 'openai/gpt-4.1-mini';

async function digest(text: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

function aiAvailable() {
  return Boolean(process.env['AI_GATEWAY_API_KEY'] || process.env['VERCEL_OIDC_TOKEN']);
}

// Returns one translated string (or null) per input, using tmdb_translation_cache to avoid retranslating.
export async function translateTexts(texts: string[], locale: string): Promise<(string | null)[]> {
  const target = resolveLocale(locale);
  if (!texts.length) return [];
  const { supabaseAdmin: db } = await import('@/integrations/supabase/client.server');
  const keys = await Promise.all(texts.map(digest));
  const { data: cached } = await db.from('tmdb_translation_cache').select('resource_key,translated_text').eq('locale', target).in('resource_key', keys);
  const found = new Map((cached || []).map(r => [r.resource_key as string, r.translated_text as string]));
  const missing = texts.map((text, i) => ({ text, key: keys[i]! })).filter(m => !found.has(m.key));
  if (missing.length && aiAvailable()) {
    try {
      const { text: out } = await generateText({
        model: MODEL,
        system: `You translate movie and TV show text into ${TARGETS[target]}. Reply with only a JSON object {"translations":[...]} containing one string per input, in the same order. Translate faithfully and naturally; keep proper names unchanged; no commentary.`,
        prompt: `Translate to ${TARGETS[target]} as json: ${JSON.stringify(missing.map(m => m.text))}`,
      });
      const parsed = JSON.parse(out.replace(/```json|```/g, '').trim());
      const translations: unknown[] = Array.isArray(parsed?.translations) ? parsed.translations : [];
      const rows: { resource_key: string; locale: string; source_text: string; translated_text: string; updated_at: string }[] = [];
      missing.forEach((m, j) => {
        const value = translations[j];
        if (typeof value === 'string' && value.trim()) {
          found.set(m.key, value.trim());
          rows.push({ resource_key: m.key, locale: target, source_text: m.text, translated_text: value.trim(), updated_at: new Date().toISOString() });
        }
      });
      if (rows.length) await db.from('tmdb_translation_cache').upsert(rows);
    } catch (e) {
      console.error('AI translation failed', e);
    }
  }
  return texts.map((_, i) => found.get(keys[i]!) ?? null);
}
