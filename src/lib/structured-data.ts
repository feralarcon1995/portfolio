import { LOCALES, type Locale } from '@/lib/i18n/locale';
import { absoluteUrl } from '@/lib/seo';

export const PERSON_NAME = 'Fernando Alarcón';
export const SOCIAL_PROFILES = [
  'https://github.com/feralarcon1995',
  'https://www.linkedin.com/in/feralarcon1995',
  'https://x.com/medicenferpy',
] as const;

type Node = Record<string, unknown>;
export type JsonLdGraph = { '@context': 'https://schema.org'; '@graph': Node[] };

export type PersonInput = {
  email: string;
  knowsAbout: string[];
  currentCompany?: { name: string; url?: string };
};

type TechEntry = string | { name: string; version?: string };

/** Unique technology names (versions stripped), in first-seen order. */
export function collectTechnologies(items: Array<{ technologies: TechEntry[] }>, max = 25): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of items) {
    for (const entry of item.technologies) {
      const name = (typeof entry === 'string' ? entry : entry.name).trim();
      const key = name.toLowerCase();
      if (!name || seen.has(key)) continue;
      seen.add(key);
      out.push(name);
    }
  }
  return out.slice(0, max);
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

/** "Jun 2024 - Currently" -> "2024-06" (English month abbreviations, start of the range). */
export function parseJournalStart(date: string): string | undefined {
  const match = date.trim().match(/^([A-Za-z]{3})[a-z]*\.?\s+(\d{4})/);
  if (!match) return undefined;
  const month = MONTHS.indexOf(match[1].toLowerCase());
  if (month === -1) return undefined;
  return `${match[2]}-${String(month + 1).padStart(2, '0')}`;
}

const personId = (siteUrl: string) => `${siteUrl}/#person`;
const websiteId = (siteUrl: string) => `${siteUrl}/#website`;

function personNode(siteUrl: string, person: PersonInput): Node {
  return {
    '@type': 'Person',
    '@id': personId(siteUrl),
    name: PERSON_NAME,
    alternateName: 'medicenferpy',
    jobTitle: 'Frontend & Fullstack Developer',
    email: person.email,
    url: `${siteUrl}/`,
    image: `${siteUrl}/images/me.png`,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Buenos Aires',
      addressCountry: 'AR',
    },
    sameAs: [...SOCIAL_PROFILES],
    knowsAbout: person.knowsAbout,
    ...(person.currentCompany
      ? {
          worksFor: {
            '@type': 'Organization',
            name: person.currentCompany.name,
            ...(person.currentCompany.url ? { url: person.currentCompany.url } : {}),
          },
        }
      : {}),
  };
}

function websiteNode(siteUrl: string): Node {
  return {
    '@type': 'WebSite',
    '@id': websiteId(siteUrl),
    url: `${siteUrl}/`,
    name: `${PERSON_NAME} — Portfolio`,
    inLanguage: [...LOCALES],
    publisher: { '@id': personId(siteUrl) },
  };
}

function breadcrumbNode(siteUrl: string, locale: Locale, homeName: string, name: string, path: string): Node {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: homeName, item: absoluteUrl(siteUrl, locale, '/') },
      { '@type': 'ListItem', position: 2, name, item: absoluteUrl(siteUrl, locale, path) },
    ],
  };
}

const graph = (nodes: Node[]): JsonLdGraph => ({ '@context': 'https://schema.org', '@graph': nodes });

export function buildHomeGraph(input: {
  siteUrl: string;
  locale: Locale;
  description: string;
  person: PersonInput;
}): JsonLdGraph {
  const { siteUrl, locale, description, person } = input;
  return graph([
    personNode(siteUrl, person),
    websiteNode(siteUrl),
    {
      '@type': 'ProfilePage',
      url: absoluteUrl(siteUrl, locale, '/'),
      name: `${PERSON_NAME} — Portfolio`,
      description,
      inLanguage: locale,
      isPartOf: { '@id': websiteId(siteUrl) },
      mainEntity: { '@id': personId(siteUrl) },
    },
  ]);
}

export function buildProjectGraph(input: {
  siteUrl: string;
  locale: Locale;
  id: string;
  name: string;
  description: string;
  /** Site-relative image path (e.g. `/images/projects/a.png`). */
  image?: string;
  year: string;
  technologies: string[];
  homeName: string;
  person: PersonInput;
}): JsonLdGraph {
  const { siteUrl, locale, id, name, description, image, year, technologies, homeName, person } = input;
  const path = `/projects/${id}`;
  const dateCreated = year.match(/\d{4}/)?.[0];
  return graph([
    personNode(siteUrl, person),
    breadcrumbNode(siteUrl, locale, homeName, name, path),
    {
      '@type': 'CreativeWork',
      name,
      description,
      url: absoluteUrl(siteUrl, locale, path),
      inLanguage: locale,
      ...(image ? { image: `${siteUrl}${image}` } : {}),
      ...(dateCreated ? { dateCreated } : {}),
      author: { '@id': personId(siteUrl) },
      keywords: technologies.join(', '),
    },
  ]);
}

export function buildJournalGraph(input: {
  siteUrl: string;
  locale: Locale;
  slug: string;
  headline: string;
  description: string;
  image?: string;
  /** Original (English) date range, e.g. "Jun 2024 - Currently". */
  date: string;
  homeName: string;
  person: PersonInput;
}): JsonLdGraph {
  const { siteUrl, locale, slug, headline, description, image, date, homeName, person } = input;
  const path = `/journal/${slug}`;
  const datePublished = parseJournalStart(date);
  return graph([
    personNode(siteUrl, person),
    breadcrumbNode(siteUrl, locale, homeName, headline, path),
    {
      '@type': 'Article',
      headline,
      description,
      url: absoluteUrl(siteUrl, locale, path),
      inLanguage: locale,
      ...(image ? { image: `${siteUrl}${image}` } : {}),
      ...(datePublished ? { datePublished } : {}),
      author: { '@id': personId(siteUrl) },
      publisher: { '@id': personId(siteUrl) },
    },
  ]);
}

/** JSON for an inline `<script type="application/ld+json">`; `<` is escaped so content cannot close the tag. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
