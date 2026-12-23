import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { journalExperiences, getJournalBySlug } from '@/data/journalExperiences';
import JournalArticle from '@/components/Journal/JournalArticle';
import { getDictionary } from '@/i18n';
import { LOCALES, isLocale } from '@/lib/i18n/locale';
import { localizeJournal } from '@/lib/i18n/localize';
import JsonLd from '@/components/seo/JsonLd';
import { getPersonInput, journalOrganization, journalStructuredImage } from '@/lib/person-data';
import { buildPageMetadata } from '@/lib/seo';
import { buildJournalGraph } from '@/lib/structured-data';
import { getSiteUrl } from '@/lib/siteUrl';

export const dynamicParams = false;

type Props = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => journalExperiences.map((e) => ({ locale, slug: e.slug })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const original = getJournalBySlug(slug);
  if (!isLocale(locale) || !original) return {};
  const t = getDictionary(locale);
  const entry = localizeJournal(original, locale);
  return buildPageMetadata({
    siteUrl: getSiteUrl(),
    locale,
    path: `/journal/${slug}`,
    title: `${entry.company} · ${t.meta.journalSuffix}`,
    description: entry.description,
    type: 'article',
    siteName: t.meta.siteName,
  });
}

export default async function JournalEntryPage({ params }: Props) {
  const { locale, slug } = await params;
  const original = getJournalBySlug(slug);
  if (!isLocale(locale) || !original) notFound();

  const t = getDictionary(locale);
  const entry = localizeJournal(original, locale);
  const graph = buildJournalGraph({
    siteUrl: getSiteUrl(),
    locale,
    slug,
    headline: `${entry.company} · ${t.meta.journalSuffix}`,
    description: entry.description,
    image: journalStructuredImage(original),
    organization: journalOrganization(original),
    date: original.date,
    homeName: t.meta.breadcrumbHome,
    person: getPersonInput(),
  });

  return (
    <>
      <JsonLd data={graph} />
      <JournalArticle entry={entry} />
    </>
  );
}
