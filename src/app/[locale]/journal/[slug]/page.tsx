import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { journalExperiences, getJournalBySlug } from '@/data/journalExperiences';
import JournalArticle from '@/components/Journal/JournalArticle';
import { getDictionary } from '@/i18n';
import { LOCALES, isLocale } from '@/lib/i18n/locale';
import { localizeJournal } from '@/lib/i18n/localize';
import { buildPageMetadata } from '@/lib/seo';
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
    image: `${getSiteUrl()}${entry.image}`,
    type: 'article',
    siteName: t.meta.siteName,
  });
}

export default async function JournalEntryPage({ params }: Props) {
  const { locale, slug } = await params;
  const original = getJournalBySlug(slug);
  if (!isLocale(locale) || !original) notFound();

  return <JournalArticle entry={localizeJournal(original, locale)} />;
}
