import { journalExperiences, type JournalExperience } from '@/data/journalExperiences';
import { projectData } from '@/data/projectsData';
import { CONTACT_EMAIL } from '@/lib/site';
import { collectTechnologies, type OrganizationInput, type PersonInput } from '@/lib/structured-data';

/** Placeholder artwork shared by several entries; never a representative image. */
const GENERIC_IMAGES = new Set(['/images/exp.png']);

const isRaster = (src: string) => !/.svg$/i.test(src);

/** Employer logo (the card thumbnail) as an Organization for structured data. */
export function journalOrganization(entry: Pick<JournalExperience, 'company' | 'link_company' | 'thumbnail'>): OrganizationInput {
  return { name: entry.company, url: entry.link_company, logo: entry.thumbnail };
}

/** Best image for JSON-LD: the entry image unless generic, else the company logo (SVG allowed). */
export function journalStructuredImage(entry: Pick<JournalExperience, 'image' | 'thumbnail'>): string {
  return GENERIC_IMAGES.has(entry.image) ? entry.thumbnail : entry.image;
}

/** Best image for the image sitemap: raster only, never the generic placeholder; undefined when none. */
export function journalSitemapImage(entry: Pick<JournalExperience, 'image' | 'thumbnail'>): string | undefined {
  const candidates = [entry.image, entry.thumbnail].filter((src) => !GENERIC_IMAGES.has(src) && isRaster(src));
  return candidates[0];
}

/** Person details derived from the portfolio data (email, skills, current employer). */
export function getPersonInput(): PersonInput {
  const current = journalExperiences.find((e) => /currently|present/i.test(e.date));
  return {
    email: CONTACT_EMAIL,
    knowsAbout: collectTechnologies(projectData),
    ...(current ? { currentCompany: journalOrganization(current) } : {}),
  };
}
