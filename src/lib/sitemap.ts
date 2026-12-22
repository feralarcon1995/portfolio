import { DEFAULT_LOCALE, LOCALES, localizedPath, type Locale } from '@/lib/i18n/locale';

export type SitemapInput = {
  base: string;
  lastmod: string;
  projectIds: string[];
  journalSlugs: string[];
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

export function buildSitemapXml(input: SitemapInput): string {
  const entries = buildSitemapEntries(input);
  const body = entries
    .map((entry) => {
      const alternates = [
        ...LOCALES.map(
          (locale) =>
            `    <xhtml:link rel="alternate" hreflang="${locale}" href="${urlFor(input.base, locale, entry.path)}" />`,
        ),
        `    <xhtml:link rel="alternate" hreflang="x-default" href="${urlFor(input.base, DEFAULT_LOCALE, entry.path)}" />`,
      ].join('\n');
      return `  <url>
    <loc>${entry.loc}</loc>
${alternates}
    <changefreq>monthly</changefreq>
    <lastmod>${input.lastmod}</lastmod>
    <priority>${entry.priority}</priority>
  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${body}
</urlset>`;
}
