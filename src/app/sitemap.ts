import type { MetadataRoute } from 'next';
import { journalExperiences } from '@/data/journalExperiences';
import { projectData } from '@/data/projectsData';
import { getSiteUrl } from '@/lib/siteUrl';
import { buildSitemapRoutes } from '@/lib/sitemap';

export default function sitemap(): MetadataRoute.Sitemap {
  return buildSitemapRoutes({
    base: getSiteUrl(),
    lastmod: new Date().toISOString(),
    journalSlugs: journalExperiences.map((e) => e.slug),
    projectIds: projectData.map((p) => p.id),
  });
}
