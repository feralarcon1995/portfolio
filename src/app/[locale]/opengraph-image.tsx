import { notFound } from 'next/navigation';
import { OG_SIZE } from '@/lib/og/content';
import { renderOgImage } from '@/lib/og/image';
import { LOCALES, isLocale } from '@/lib/i18n/locale';

export async function generateImageMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const alt =
    locale === 'es'
      ? 'Fernando Alarcon — Frontend Engineer en Buenos Aires: captura de la página de inicio del portfolio'
      : 'Fernando Alarcon — Frontend Engineer in Buenos Aires: screenshot of the portfolio home page';
  return [{ id: 'default', alt, size: OG_SIZE, contentType: 'image/png' }];
}

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return renderOgImage({ kind: 'home', locale }, 'home');
}
