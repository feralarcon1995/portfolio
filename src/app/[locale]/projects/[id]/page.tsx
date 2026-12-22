import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { projectData } from '@/data/projectsData';
import { buildProjectDetailViewModel } from '@/lib/projectDetailViewModel';
import ProjectShowcasePage from '@/components/ProjectDetail/ProjectShowcasePage';
import Footer from '@/components/Footer/Footer';
import { getDictionary } from '@/i18n';
import { LOCALES, isLocale } from '@/lib/i18n/locale';
import { localizeProject } from '@/lib/i18n/localize';
import { buildPageMetadata } from '@/lib/seo';
import { getSiteUrl } from '@/lib/siteUrl';

export const dynamicParams = false;

type Props = { params: Promise<{ locale: string; id: string }> };

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => projectData.map((project) => ({ locale, id: project.id })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, id } = await params;
  const original = projectData.find((item) => item.id === id);
  if (!isLocale(locale) || !original) return {};
  const project = localizeProject(original, locale);
  const siteUrl = getSiteUrl();
  const imagePath = project.heroImage || project.images[0]?.src || '/hero.png';
  return buildPageMetadata({
    siteUrl,
    locale,
    path: `/projects/${id}`,
    title: project.title,
    description: project.summary,
    image: `${siteUrl}${imagePath}`,
    type: 'article',
    siteName: getDictionary(locale).meta.siteName,
  });
}

export default async function ProjectPage({ params }: Props) {
  const { locale, id } = await params;
  const original = projectData.find((item) => item.id === id);
  if (!isLocale(locale) || !original) notFound();

  const t = getDictionary(locale);
  const project = localizeProject(original, locale);
  const next = projectData.find((p) => p.id === original.next);
  const nextProject = next ? localizeProject(next, locale) : undefined;
  const vm = buildProjectDetailViewModel(project, { kickerSuffix: t.projectPage.kickerSuffix });

  return (
    <>
      <ProjectShowcasePage
        vm={vm}
        nextProject={nextProject}
        index={projectData.findIndex((p) => p.id === id)}
        total={projectData.length}
      />
      <Footer />
    </>
  );
}
