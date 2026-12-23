import { LOCALES, type Locale } from '@/lib/i18n/locale';
import { absoluteUrl } from '@/lib/seo';

export const PERSON_NAME = 'Fernando Alarcon';
export const SOCIAL_PROFILES = [
  'https://github.com/feralarcon1995',
  'https://www.linkedin.com/in/feralarcon1995/',
  'https://x.com/medicenferpy',
] as const;

type Node = Record<string, unknown>;
export type JsonLdGraph = { '@context': 'https://schema.org'; '@graph': Node[] };

export type OrganizationInput = {
  name: string;
  url?: string;
  /** Site-relative logo path (e.g. `/images/company_logo/x.jpg`) or absolute URL. */
  logo?: string;
};

export type PersonInput = {
  email: string;
  knowsAbout: string[];
  currentCompany?: OrganizationInput;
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
const toAbsolute = (siteUrl: string, path: string) => (/^https?:\/\//.test(path) ? path : `${siteUrl}${path}`);

function organizationNode(siteUrl: string, org: OrganizationInput): Node {
  return {
    '@type': 'Organization',
    name: org.name,
    ...(org.url ? { url: org.url } : {}),
    ...(org.logo ? { logo: { '@type': 'ImageObject', url: toAbsolute(siteUrl, org.logo) } } : {}),
  };
}

function imageNode(url: string, caption?: string): Node {
  return { '@type': 'ImageObject', url, contentUrl: url, ...(caption ? { caption } : {}) };
}

function personNode(siteUrl: string, person: PersonInput): Node {
  return {
    '@type': 'Person',
    '@id': personId(siteUrl),
    name: PERSON_NAME,
    alternateName: ['medicenferpy', 'Ferpy'],
    description: 'Frontend Engineer based in Buenos Aires, Argentina, building web products since 2020.',
    jobTitle: 'Frontend Engineer',
    email: `mailto:${person.email}`,
    url: `${siteUrl}/`,
    image: imageNode(`${siteUrl}/images/me.png`, PERSON_NAME),
    knowsLanguage: [...LOCALES],
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Buenos Aires',
      addressCountry: 'AR',
    },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'professional inquiries',
      email: person.email,
      availableLanguage: ['English', 'Spanish'],
    },
    sameAs: [...SOCIAL_PROFILES],
    knowsAbout: person.knowsAbout,
    ...(person.currentCompany ? { worksFor: organizationNode(siteUrl, person.currentCompany) } : {}),
  };
}

function websiteNode(siteUrl: string): Node {
  return {
    '@type': 'WebSite',
    '@id': websiteId(siteUrl),
    url: `${siteUrl}/`,
    name: `${PERSON_NAME} — Portfolio`,
    description: 'Portfolio of Fernando Alarcon, Frontend Engineer: projects, experience and contact.',
    inLanguage: [...LOCALES],
    publisher: { '@id': personId(siteUrl) },
  };
}

function breadcrumbNode(siteUrl: string, locale: Locale, homeName: string, name: string, path: string): Node {
  return {
    '@type': 'BreadcrumbList',
    '@id': `${absoluteUrl(siteUrl, locale, path)}#breadcrumb`,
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
  /** Absolute URL of the page's Open Graph image. */
  ogImage?: string;
}): JsonLdGraph {
  const { siteUrl, locale, description, person, ogImage } = input;
  const url = absoluteUrl(siteUrl, locale, '/');
  return graph([
    personNode(siteUrl, person),
    websiteNode(siteUrl),
    {
      '@type': 'ProfilePage',
      '@id': `${url}#webpage`,
      url,
      name: `${PERSON_NAME} — Portfolio`,
      description,
      inLanguage: locale,
      isPartOf: { '@id': websiteId(siteUrl) },
      mainEntity: { '@id': personId(siteUrl) },
      about: { '@id': personId(siteUrl) },
      ...(ogImage ? { primaryImageOfPage: imageNode(ogImage) } : {}),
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
  const url = absoluteUrl(siteUrl, locale, path);
  const dateCreated = year.match(/\d{4}/)?.[0];
  return graph([
    personNode(siteUrl, person),
    breadcrumbNode(siteUrl, locale, homeName, name, path),
    {
      '@type': 'CreativeWork',
      '@id': `${url}#project`,
      name,
      description,
      url,
      mainEntityOfPage: url,
      inLanguage: locale,
      ...(image ? { image: toAbsolute(siteUrl, image) } : {}),
      ...(dateCreated ? { dateCreated } : {}),
      author: { '@id': personId(siteUrl) },
      creator: { '@id': personId(siteUrl) },
      publisher: { '@id': personId(siteUrl) },
      isPartOf: { '@id': websiteId(siteUrl) },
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
  /** Representative image: site-relative path or absolute URL. */
  image?: string;
  /** Employer or client the entry is about, with its logo. */
  organization?: OrganizationInput;
  /** Original (English) date range, e.g. "Jun 2024 - Currently". */
  date: string;
  homeName: string;
  person: PersonInput;
}): JsonLdGraph {
  const { siteUrl, locale, slug, headline, description, image, organization, date, homeName, person } = input;
  const path = `/journal/${slug}`;
  const url = absoluteUrl(siteUrl, locale, path);
  const datePublished = parseJournalStart(date);
  return graph([
    personNode(siteUrl, person),
    breadcrumbNode(siteUrl, locale, homeName, headline, path),
    {
      '@type': 'Article',
      '@id': `${url}#article`,
      headline,
      description,
      url,
      mainEntityOfPage: url,
      inLanguage: locale,
      ...(image ? { image: toAbsolute(siteUrl, image) } : {}),
      ...(datePublished ? { datePublished } : {}),
      author: { '@id': personId(siteUrl) },
      publisher: { '@id': personId(siteUrl) },
      isPartOf: { '@id': websiteId(siteUrl) },
      ...(organization ? { about: organizationNode(siteUrl, organization) } : {}),
    },
  ]);
}

/** JSON for an inline `<script type="application/ld+json">`; `<` is escaped so content cannot close the tag. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
