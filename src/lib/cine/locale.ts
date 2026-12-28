export const locales = ['pt-BR', 'en', 'es'] as const;
export type Locale = typeof locales[number];
export function resolveLocale(value?: string | null): Locale {
  const code = value?.toLowerCase().split('-')[0];
  return code === 'en' ? 'en' : code === 'es' ? 'es' : 'pt-BR';
}
export function providerLocale(locale: Locale) { return locale === 'en' ? 'en-US' : locale === 'es' ? 'es-ES' : 'pt-BR'; }
