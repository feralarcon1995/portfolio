import type { Metadata } from 'next';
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

export function absoluteUrl(siteUrl: string, locale: Locale, path: string): string {
  const localized = localizedPath(locale, path);
  return `${siteUrl}${localized === '/' ? '' : localized}`;
}

/** Per-page metadata: title, canonical, hreflang alternates, Open Graph and Twitter. */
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
  const pageTitle = `${title} | Fernando Alarcon`;
  const url = absoluteUrl(siteUrl, locale, path);
  const ogImage = image || `${siteUrl}/hero.png`;

  return {
    title: pageTitle,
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
      images: [ogImage],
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
      images: [ogImage],
    },
  };
}
