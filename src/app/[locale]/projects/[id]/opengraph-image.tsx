import { notFound } from 'next/navigation';
import { projectData } from '@/data/projectsData';
import { OG_SIZE } from '@/lib/og/content';
import { renderOgImage } from '@/lib/og/image';
import { LOCALES, isLocale } from '@/lib/i18n/locale';
import { localizeProject } from '@/lib/i18n/localize';

export const alt = 'Fernando Alarcon — project case study';
export const size = OG_SIZE;
export const contentType = 'image/png';

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => projectData.map((project) => ({ locale, id: project.id })));
}

export default async function Image({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  const original = projectData.find((item) => item.id === id);
  if (!isLocale(locale) || !original) notFound();
  const project = localizeProject(original, locale);
  return renderOgImage({
    kind: 'project',
    locale,
    title: project.title,
    category: project.category,
    role: project.role,
    year: project.year,
  });
}
