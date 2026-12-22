import { DEFAULT_LOCALE, LOCALES, localizedPath, type Locale } from '@/lib/i18n/locale';

export type SitemapInput = {
  base: string;
  lastmod: string;
  projectIds: string[];
  journalSlugs: string[];
  /** Absolute image URLs per locale-free path, listed as `<image:image>` entries. */
  imagesByPath?: Record<string, string[]>;
};

export type SitemapEntry = {
  loc: string;
  priority: string;
  locale: Locale;
  /** Locale-free path, shared by all language variants of the same page. */
  path: string;
};

export function buildSitemapEntries({ base, projectIds, journalSlugs }: SitemapInput): SitemapEntry[] {
  const paths = [
    '/',
    ...journalSlugs.map((slug) => `/journal/${slug}`),
    ...projectIds.map((id) => `/projects/${id}`),
  ];

  return paths.flatMap((path) =>
    LOCALES.map((locale) => {
      const localized = localizedPath(locale, path);
      return {
        loc: `${base}${localized === '/' ? '' : localized}`,
        priority: path === '/' ? '1.0' : path.startsWith('/projects') ? '0.8' : '0.7',
        locale,
        path,
      };
    }),
  );
}

function urlFor(base: string, locale: Locale, path: string): string {
  const localized = localizedPath(locale, path);
  return `${base}${localized === '/' ? '' : localized}`;
}

/** Shape compatible with Next's `MetadataRoute.Sitemap` (`app/sitemap.ts`). */
export type SitemapRoute = {
  url: string;
  lastModified: string;
  changeFrequency: 'monthly';
  priority: number;
  alternates: { languages: Record<string, string> };
  images?: string[];
};

export function buildSitemapRoutes(input: SitemapInput): SitemapRoute[] {
  return buildSitemapEntries(input).map((entry) => ({
    url: entry.loc,
    lastModified: input.lastmod,
    changeFrequency: 'monthly',
    priority: Number(entry.priority),
    alternates: {
      languages: {
        ...Object.fromEntries(LOCALES.map((l) => [l, urlFor(input.base, l, entry.path)])),
        'x-default': urlFor(input.base, DEFAULT_LOCALE, entry.path),
      },
    },
    ...(input.imagesByPath?.[entry.path]?.length ? { images: input.imagesByPath[entry.path] } : {}),
  }));
}
