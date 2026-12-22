import type { MetadataRoute } from 'next';
import { journalExperiences } from '@/data/journalExperiences';
import { projectData } from '@/data/projectsData';
import { getSiteUrl } from '@/lib/siteUrl';
import { buildSitemapRoutes } from '@/lib/sitemap';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl();
  const imagesByPath: Record<string, string[]> = {
    '/': [`${base}/images/me.png`],
    ...Object.fromEntries(
      projectData.map((p) => [
        `/projects/${p.id}`,
        [p.heroImage, ...p.images.map((i) => i.src)].filter((src, i, all) => src && all.indexOf(src) === i).map((src) => `${base}${src}`),
      ]),
    ),
    ...Object.fromEntries(journalExperiences.map((e) => [`/journal/${e.slug}`, [`${base}${e.image}`]])),
  };
  return buildSitemapRoutes({
    base,
    lastmod: new Date().toISOString(),
    journalSlugs: journalExperiences.map((e) => e.slug),
    projectIds: projectData.map((p) => p.id),
    imagesByPath,
  });
}
