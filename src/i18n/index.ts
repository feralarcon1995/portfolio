import { normalizeLocale, type Locale } from '@/lib/i18n/locale';
import { en, type Dictionary } from './en';
import { es } from './es';

export type { Dictionary } from './en';

const dictionaries: Record<Locale, Dictionary> = { en, es };

/** Dictionary for a locale, falling back to English for anything unknown. Server-safe. */
export function getDictionary(locale?: string | null): Dictionary {
  return dictionaries[normalizeLocale(locale)];
}

/** Replaces `{name}` placeholders. */
export function format(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(vars[key] ?? `{${key}}`));
}
