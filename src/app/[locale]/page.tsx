import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Hero from '@/components/Hero/Hero';
import About from '@/components/About/About';
import Experiencie from '@/components/Experiencie/Experiencie';
import Projects from '@/components/Projects/Projects';
import ZoomParallax from '@/components/ZoomParallax/ZoomParallax';
import ContactForm from '@/components/Contact/contact-form';
import Footer from '@/components/Footer/Footer';
import Curtains, { type CurtainPair } from '@/components/motion/Curtains';
import { projectData } from '@/data/projectsData';
import { journalExperiences } from '@/data/journalExperiences';
import { getDictionary } from '@/i18n';
import { isLocale } from '@/lib/i18n/locale';
import { localizeJournalList, localizeProjects } from '@/lib/i18n/localize';
import JsonLd from '@/components/seo/JsonLd';
import { getPersonInput } from '@/lib/person-data';
import { buildPageMetadata } from '@/lib/seo';
import { buildHomeGraph } from '@/lib/structured-data';
import { getSiteUrl } from '@/lib/siteUrl';

export const dynamicParams = false;

/** Projects shown in the hero strip (best looking hero images first). */
const HERO_PROJECT_IDS = ['gastando', 'handcode', 'linkinpark', 'tiendablu'];

const HOME_CURTAINS: CurtainPair[] = [
  { under: '#hero', over: '#about-stack' },
  { under: '#about-band', over: '#experiencie' },
];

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
    siteName: t.meta.siteName,
  });
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const projects = localizeProjects(projectData, locale);
  const featured = HERO_PROJECT_IDS.flatMap((id) => projects.filter((project) => project.id === id));
  const covers = projects.flatMap((project) => (project.images[0] ? [project.images[0].src] : [])).slice(0, 7);

  const graph = buildHomeGraph({
    siteUrl: getSiteUrl(),
    locale,
    description: getDictionary(locale).meta.homeDescription,
    person: getPersonInput(),
  });

  return (
    <>
      <JsonLd data={graph} />
      <Curtains pairs={HOME_CURTAINS} />
      <Hero projects={featured} />
      <About />
      <Experiencie entries={localizeJournalList(journalExperiences, locale)} />
      <ZoomParallax images={covers} />
      <Projects projects={projects} />
      <ContactForm />
      <Footer />
    </>
  );
}
