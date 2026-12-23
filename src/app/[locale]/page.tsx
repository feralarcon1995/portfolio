import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Hero from '@/components/Hero/Hero';
import About from '@/components/About/About';
import Experiencie from '@/components/Experiencie/Experiencie';
import Projects from '@/components/Projects/Projects';
import WorkReel from '@/components/WorkReel/WorkReel';
import Contact from '@/components/Contact/Contact';
import Footer from '@/components/Footer/Footer';
import Curtains, { type CurtainPair } from '@/components/motion/Curtains';
import { projectData } from '@/data/projectsData';
import { journalExperiences } from '@/data/journalExperiences';
import { getDictionary } from '@/i18n';
import { isLocale } from '@/lib/i18n/locale';
import { localizeJournalList, localizeProjects } from '@/lib/i18n/localize';
import JsonLd from '@/components/seo/JsonLd';
import { getPersonInput } from '@/lib/person-data';
import { buildPageMetadata, ogImageUrl } from '@/lib/seo';
import { buildHomeGraph } from '@/lib/structured-data';
import { getSiteUrl } from '@/lib/siteUrl';

export const dynamicParams = false;

const HOME_CURTAINS: CurtainPair[] = [
  { under: '#hero', over: '#about-stack' },
  { under: '#about-band', over: '#experiencie', pin: true },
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
  // Hero image trail: every project's hero image, plus a second shot of the first few for variety.
  const trail = [
    ...projects.map((project) => ({ src: project.heroImage || project.images[0]?.src, id: project.id, title: project.title })),
    ...projects.slice(0, 5).map((project) => ({ src: project.images[1]?.src, id: project.id, title: project.title })),
  ].filter((item): item is { src: string; id: string; title: string } => Boolean(item.src));
  // Work reel: every project shot (deduped), not just covers, so the columns rarely repeat.
  const shots = Array.from(new Set(projects.flatMap((project) => project.images.map((image) => image.src)))).slice(0, 24);

  const currentJob = journalExperiences.find((entry) => /currently|present|actual/i.test(entry.date));
  const current = currentJob ? { title: currentJob.title, company: currentJob.company } : null;

  const siteUrl = getSiteUrl();
  const graph = buildHomeGraph({
    siteUrl,
    ogImage: ogImageUrl(siteUrl, locale, '/'),
    locale,
    description: getDictionary(locale).meta.homeDescription,
    person: getPersonInput(),
  });

  return (
    <>
      <JsonLd data={graph} />
      <Curtains pairs={HOME_CURTAINS} />
      <Hero trail={trail} current={current} />
      <About />
      <Experiencie entries={localizeJournalList(journalExperiences, locale)} />
      <WorkReel shots={shots} count={projects.length} since={2020} />
      <Projects projects={projects} />
      <Contact />
      <Footer />
    </>
  );
}
