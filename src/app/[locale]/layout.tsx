import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { notFound } from 'next/navigation';
import '@/styles/globals.css';
import Navbar from '@/components/Navbar/Navbar';
import Cursor from '@/components/motion/Cursor';
import PageBackground from '@/components/motion/PageBackground';
import PageTransitionOverlay from '@/components/PageTransition/PageTransitionOverlay';
import PreLoaderGate from '@/components/PreLoader/PreLoaderGate';
import ActiveSectionSync from '@/components/ActiveSection/ActiveSectionSync';
import { SmoothScrollProvider } from '@/components/SmoothScroll/SmoothScrollProvider';
import { I18nProvider } from '@/i18n/client';
import { getDictionary } from '@/i18n';
import { LOCALES, isLocale } from '@/lib/i18n/locale';
import { getSiteUrl } from '@/lib/siteUrl';

const FounderGrotestk = localFont({
  src: [
    { path: '../../assets/fonts/founders-grotesk-test-light.woff', weight: '300', style: 'normal' },
    { path: '../../assets/fonts/founders-grotesk-test-semibold.woff', weight: '600', style: 'normal' },
  ],
  variable: '--font-founder',
  fallback: ['system-ui', 'sans-serif'],
});

const Monument = localFont({
  src: '../../assets/fonts/MonumentExtended-Bold.otf',
  variable: '--font-monument',
  weight: '900',
});

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#F2E5BF',
};

type LayoutProps = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Pick<LayoutProps, 'params'>): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale);
  return {
    metadataBase: new URL(getSiteUrl()),
    authors: [{ name: 'Fernando Alarcon' }],
    keywords: t.meta.keywords,
    robots: { index: true, follow: true },
    verification: { google: 'Rzd8SbIVpnsPU-pj-nmRWyCJ7uk70isbEulxrksaif4' },
    icons: {
      icon: [
        { url: '/favicon.png' },
        { url: '/favicon.png', type: 'image/png', sizes: '32x32' },
        { url: '/favicon.png', type: 'image/png', sizes: '16x16' },
      ],
      apple: [{ url: '/favicon.png', sizes: '180x180' }],
    },
    manifest: '/site.webmanifest',
    other: { language: t.meta.language },
  };
}

function personJsonLd(siteUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: 'Fernando Alarcon',
    alternateName: ['medicenferpy', 'MEDICENFERPY'],
    url: `${siteUrl}/`,
    image: `${siteUrl}/images/me.png`,
    jobTitle: 'Creative Developer',
    worksFor: { '@type': 'Organization', name: 'Proactive Talent Hub' },
    alumniOf: 'CoderHouse',
    sameAs: [
      'https://github.com/feralarcon1995',
      'https://linkedin.com/in/feralarcon1995',
      'https://x.com/medicenferpy',
    ],
    knowsAbout: ['Web Development', 'React', 'Next.js', 'JavaScript'],
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dictionary = getDictionary(locale);
  const jsonLd = JSON.stringify(personJsonLd(getSiteUrl())).replace(/</g, '\\u003c');

  return (
    <html lang={locale} className={`${Monument.variable} ${FounderGrotestk.variable}`}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0&display=swap"
          rel="stylesheet"
        />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      </head>
      <body>
        <I18nProvider locale={locale} dictionary={dictionary}>
          <PreLoaderGate />
          <SmoothScrollProvider>
            <ActiveSectionSync />
            <Cursor />
            <PageBackground />
            <Navbar />
            <main>{children}</main>
            <PageTransitionOverlay />
          </SmoothScrollProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
