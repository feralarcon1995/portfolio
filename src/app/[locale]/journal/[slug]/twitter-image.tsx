import { notFound } from 'next/navigation';
import { journalExperiences, getJournalBySlug } from '@/data/journalExperiences';
import { OG_SIZE } from '@/lib/og/content';
import { renderOgImage } from '@/lib/og/image';
import { LOCALES, isLocale } from '@/lib/i18n/locale';
import { localizeJournal } from '@/lib/i18n/localize';

export const alt = 'Fernando Alarcon — professional experience';
export const size = OG_SIZE;
export const contentType = 'image/png';

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => journalExperiences.map((e) => ({ locale, slug: e.slug })));
}

export default async function Image({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const original = getJournalBySlug(slug);
  if (!isLocale(locale) || !original) notFound();
  const entry = localizeJournal(original, locale);
  return renderOgImage({ kind: 'journal', locale, title: entry.title, company: entry.company, date: entry.date });
}
