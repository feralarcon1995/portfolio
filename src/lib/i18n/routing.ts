import { DEFAULT_LOCALE, LOCALES } from './locale';

export type LocaleRoute =
  | { type: 'next' }
  | { type: 'redirect'; pathname: string }
  | { type: 'rewrite'; pathname: string };

const hasPrefix = (pathname: string, locale: string) =>
  pathname === `/${locale}` || pathname.startsWith(`/${locale}/`);

/** Metadata image routes (`opengraph-image`, `twitter-image`) are emitted with an explicit `/en` prefix and must not redirect. */
const isMetadataImage = (pathname: string) => /\/(opengraph|twitter)-image$/.test(pathname);

/**
 * Locale routing for the proxy: the default locale (en) lives unprefixed in the browser and
 * is rewritten to `/en/...` internally; `/en/...` is redirected to the canonical unprefixed URL;
 * other locales (`/es/...`) pass through.
 */
export function resolveLocaleRoute(pathname: string): LocaleRoute {
  if (hasPrefix(pathname, DEFAULT_LOCALE) && isMetadataImage(pathname)) return { type: 'next' };
  if (hasPrefix(pathname, DEFAULT_LOCALE)) {
    const rest = pathname.slice(DEFAULT_LOCALE.length + 1).replace(/\/+$/, '');
    return { type: 'redirect', pathname: rest === '' ? '/' : rest };
  }
  if (LOCALES.some((locale) => locale !== DEFAULT_LOCALE && hasPrefix(pathname, locale))) {
    return { type: 'next' };
  }
  return { type: 'rewrite', pathname: `/${DEFAULT_LOCALE}${pathname === '/' ? '' : pathname}` };
}
