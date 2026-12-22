import { notFound } from 'next/navigation';
import { OG_SIZE } from '@/lib/og/content';
import { renderOgImage } from '@/lib/og/image';
import { LOCALES, isLocale } from '@/lib/i18n/locale';

export const alt = 'Fernando Alarcón — Frontend & Fullstack Developer, Buenos Aires';
export const size = OG_SIZE;
export const contentType = 'image/png';

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return renderOgImage({ kind: 'home', locale });
}
