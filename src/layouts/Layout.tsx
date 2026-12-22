import Head from 'next/head'
import localFont from "next/font/local";
import './Layout.module.scss';
import Navbar from '@/components/Navbar/Navbar';
import { useActiveSection } from '@/hooks/useActiveSection';
import CircularText from '@/components/CircularText/CircularText';
import { useRouter } from 'next/router';
import { SmoothScrollProvider } from '@/components/SmoothScroll/SmoothScrollProvider';
import CustomCursor from '@/components/Experiencie/CustomCursor';
import { getSiteUrl } from '@/lib/siteUrl';
import { useT } from '@/i18n';
import { LOCALES, DEFAULT_LOCALE, localizedPath, normalizeLocale } from '@/lib/i18n/locale';

interface LayoutProps {
  children: React.ReactNode;
  description?: string;
  title?: string;
  image?: string;
  type?: 'website' | 'article';
  noIndex?: boolean;
  showCircularText?: boolean;
  hideChrome?: boolean;
}

const BricolageGrotestk = localFont({
  src: "../pages/fonts/BricolageGrotesque_48pt-ExtraBold.ttf",
  variable: "--font-bricolage",
  weight: "400 700 900",
});

const FounderGrotestk = localFont({
  src: "../pages/fonts/founders-grotesk-test-semibold.woff",
  variable: "--font-founder",
  weight: "400 900",
});

const Monument = localFont({
  src: "../pages/fonts/MonumentExtended-Bold.otf",
  variable: "--font-monument",
  weight: "900",
});

export const Layout = ({
  children,
  title,
  description,
  image,
  type = 'website',
  noIndex = false,
  showCircularText = true,
  hideChrome = false
}: LayoutProps) => {
  const activeSection = useActiveSection();
  const router = useRouter();
  const siteUrl = getSiteUrl();
  const t = useT();
  const locale = normalizeLocale(router.locale);

  const metaDescription = description || t.meta.defaultDescription;

  const pageTitle = title ? `${title} | Fernando Alarcon` : `Fernando Alarcon | ${activeSection}`;
  const currentPath = router.asPath.split('?')[0].split('#')[0];
  const urlFor = (l: (typeof LOCALES)[number]) => {
    const p = localizedPath(l, currentPath);
    return `${siteUrl}${p === '/' ? '' : p}`;
  };
  const pageUrl = urlFor(locale);
  const ogImage = image || `${siteUrl}/hero.png`;
  const robotsContent = noIndex ? 'noindex, nofollow' : 'index, follow';
  return (
    <SmoothScrollProvider>
      <Head>
        <title>
          {pageTitle}
        </title>
        <meta charSet="utf-8" />
        <meta name="description" content={metaDescription} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="author" content="Fernando Alarcon" />
        <meta name="keywords" content={t.meta.keywords} />

        <meta name="robots" content={robotsContent} />
        <meta name="language" content={t.meta.language} />
        <meta name="google-site-verification" content="Rzd8SbIVpnsPU-pj-nmRWyCJ7uk70isbEulxrksaif4" />
        <link rel="canonical" href={pageUrl} />
        {LOCALES.map((l) => (
          <link key={`hreflang-${l}`} rel="alternate" hrefLang={l} href={urlFor(l)} />
        ))}
        <link rel="alternate" hrefLang="x-default" href={urlFor(DEFAULT_LOCALE)} />

        <meta property="og:type" content={type} />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:title" content={pageTitle}
        />
        <meta property="og:description" content={metaDescription} />
        <meta property="og:image" content={ogImage} />
        <meta property="og:site_name" content={t.meta.siteName} />
        <meta property="og:locale" content={t.meta.ogLocale} />
        {LOCALES.filter((l) => l !== locale).map((l) => (
          <meta key={`og-alt-${l}`} property="og:locale:alternate" content={l === 'es' ? 'es_AR' : 'en_US'} />
        ))}

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@medicenferpy" />
        <meta name="twitter:creator" content="@medicenferpy" />
        <meta name="twitter:title" content={pageTitle}
        />
        <meta name="twitter:description" content={metaDescription} />
        <meta name="twitter:image" content={ogImage} />

        <link rel="icon" href="/favicon.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/favicon.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon.png" />
        <link rel="manifest" href="/site.webmanifest" />
        <meta name="theme-color" content="#000000" />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Person",
              "name": "Fernando Alarcon",
              "alternateName": ["medicenferpy", "MEDICENFERPY"],
              "url": `${siteUrl}/`,
              "image": `${siteUrl}/images/me.png`,
              "jobTitle": "Creative Developer",
              "worksFor": {
                "@type": "Organization",
                "name": "Proactive Talent Hub"
              },
              "alumniOf": "CoderHouse",
              "sameAs": [
                "https://github.com/feralarcon1995",
                "https://linkedin.com/in/feralarcon1995",
                "https://x.com/medicenferpy"
              ],
              "knowsAbout": ["Web Development", "React", "Next.js", "JavaScript"]
            })
          }}
        />
      </Head>
      <main className={`${Monument.variable} ${BricolageGrotestk.variable} ${FounderGrotestk.variable}`}>
        {!hideChrome && <CustomCursor text="" />}
        {!hideChrome && showCircularText && (
          <CircularText
            text=" CONTACT * LET&#39;S TALK *"
            href="#about"
            onHover="pause"
            spinDuration={10}
            className="custom-class"
          />
        )}
        {!hideChrome && <Navbar />}
        {children}
      </main>
    </SmoothScrollProvider>
  )
}
