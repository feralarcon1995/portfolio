import type { Metadata } from 'next';
import NotFoundView from '@/components/NotFound/NotFoundView';
import { projectData } from '@/data/projectsData';

export const metadata: Metadata = {
  // The locale layout title template appends " — Fernando Alarcon".
  title: '404',
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

const FEATURED_COUNT = 3;

export default function NotFound() {
  const featured = projectData.slice(0, FEATURED_COUNT).map(({ id, title, category }) => ({ id, title, category }));
  return <NotFoundView projects={featured} />;
}
