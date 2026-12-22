import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Hero from '@/components/Hero/Hero';
import About from '@/components/About/About';
import Experiencie from '@/components/Experiencie/Experiencie';
import Projects from '@/components/Projects/Projects';
import ContactForm from '@/components/Contact/contact-form';
import Footer from '@/components/Footer/Footer';
import { projectData } from '@/data/projectsData';
import { journalExperiences } from '@/data/journalExperiences';
import { getDictionary } from '@/i18n';
import { isLocale } from '@/lib/i18n/locale';
import { localizeJournalList, localizeProjects } from '@/lib/i18n/localize';
import { buildPageMetadata } from '@/lib/seo';
import { getSiteUrl } from '@/lib/siteUrl';

export const dynamicParams = false;

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale);
  return buildPageMetadata({
    siteUrl: getSiteUrl(),
    locale,
    path: '/',
    title: t.meta.homeTitle,
    description: t.meta.homeDescription,
    image: 'https://www.feralarcon.com.ar/hero.png',
    siteName: t.meta.siteName,
  });
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <>
      <Hero />
      <About />
      <Experiencie entries={localizeJournalList(journalExperiences, locale)} />
      <Projects projects={localizeProjects(projectData, locale)} />
      <ContactForm />
      <Footer />
    </>
  );
}
