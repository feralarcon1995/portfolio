import type { Metadata } from 'next';
import { truncate } from '@/lib/og/content';
import { DEFAULT_LOCALE, LOCALES, localizedPath, type Locale } from '@/lib/i18n/locale';

const OG_LOCALE: Record<Locale, string> = { en: 'en_US', es: 'es_AR' };

export type PageMetaInput = {
  siteUrl: string;
  locale: Locale;
  /** Locale-free path, e.g. `/projects/x` or `/`. */
  path: string;
  title: string;
  description: string;
  image?: string;
  type?: 'website' | 'article';
  siteName?: string;
};

export const TWITTER_HANDLE = '@medicenferpy';
export const AUTHOR_NAME = 'Fernando Alarcon';
export const TITLE_SUFFIX = ` — ${AUTHOR_NAME}`;

export function absoluteUrl(siteUrl: string, locale: Locale, path: string): string {
  const localized = localizedPath(locale, path);
  return `${siteUrl}${localized === '/' ? '' : localized}`;
}

/** Absolute URL of the generated Open Graph image served by the `opengraph-image` route convention. */
export function ogImageUrl(siteUrl: string, locale: Locale, path: string): string {
  const base = path === '/' ? '' : path;
  return `${siteUrl}/${locale}${base}/opengraph-image/default`;
}

/**
 * Per-page metadata: title, canonical, hreflang alternates, Open Graph and Twitter.
 * Images come from the `opengraph-image` / `twitter-image` file convention unless `image` is passed.
 */
const MAX_DESCRIPTION = 160;

export function buildPageMetadata({
  siteUrl,
  locale,
  path,
  title,
  description,
  image,
  type = 'website',
  siteName,
}: PageMetaInput): Metadata {
  description = truncate(description, MAX_DESCRIPTION);
  const pageTitle = `${title}${TITLE_SUFFIX}`;
  const url = absoluteUrl(siteUrl, locale, path);

  return {
    title: { absolute: pageTitle },
    description,
    alternates: {
      canonical: url,
      languages: {
        ...Object.fromEntries(LOCALES.map((l) => [l, absoluteUrl(siteUrl, l, path)])),
        'x-default': absoluteUrl(siteUrl, DEFAULT_LOCALE, path),
      },
    },
    openGraph: {
      type,
      url,
      title: pageTitle,
      description,
      ...(image ? { images: [image] } : {}),
      siteName,
      locale: OG_LOCALE[locale],
      alternateLocale: LOCALES.filter((l) => l !== locale).map((l) => OG_LOCALE[l]),
    },
    twitter: {
      card: 'summary_large_image',
      site: TWITTER_HANDLE,
      creator: TWITTER_HANDLE,
      title: pageTitle,
      description,
      ...(image ? { images: [image] } : {}),
    },
  };
}
