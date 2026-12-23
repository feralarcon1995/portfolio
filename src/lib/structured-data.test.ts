import { describe, expect, it } from 'vitest';
import {
  buildHomeGraph,
  buildJournalGraph,
  buildProjectGraph,
  collectTechnologies,
  parseJournalStart,
  serializeJsonLd,
} from './structured-data';

const siteUrl = 'https://example.com';
const person = {
  email: 'me@example.com',
  knowsAbout: ['React', 'Next.js'],
  currentCompany: { name: 'Acme', url: 'https://acme.test/' },
};

const find = (graph: { '@graph': Array<Record<string, unknown>> }, type: string) =>
  graph['@graph'].find((n) => n['@type'] === type || (Array.isArray(n['@type']) && n['@type'].includes(type)));

describe('collectTechnologies', () => {
  it('dedupes, strips versions and caps the list', () => {
    const out = collectTechnologies(
      [
        { technologies: ['React', { name: 'Next.js', version: '16' }] },
        { technologies: ['react', { name: 'Zod' }] },
      ],
      3,
    );
    expect(out).toEqual(['React', 'Next.js', 'Zod']);
  });
});

describe('parseJournalStart', () => {
  it('parses month-year ranges to ISO year-month', () => {
    expect(parseJournalStart('Jun 2024 - Currently')).toBe('2024-06');
    expect(parseJournalStart('Oct 2021 - Dec 2024')).toBe('2021-10');
  });
  it('returns undefined when not parseable', () => {
    expect(parseJournalStart('whenever')).toBeUndefined();
  });
});

describe('buildHomeGraph', () => {
  const graph = buildHomeGraph({ siteUrl, locale: 'es', description: 'Desc', person, ogImage: 'https://example.com/es/opengraph-image/default' });

  it('contains Person, WebSite and ProfilePage linked by @id', () => {
    expect(graph['@context']).toBe('https://schema.org');
    const p = find(graph, 'Person')!;
    expect(p).toMatchObject({
      '@id': 'https://example.com/#person',
      name: 'Fernando Alarcon',
      alternateName: ['medicenferpy', 'Ferpy'],
      email: 'mailto:me@example.com',
      contactPoint: { '@type': 'ContactPoint', email: 'me@example.com', availableLanguage: ['English', 'Spanish'] },
      address: { '@type': 'PostalAddress', addressLocality: 'Buenos Aires', addressCountry: 'AR' },
      worksFor: { '@type': 'Organization', name: 'Acme' },
      knowsAbout: ['React', 'Next.js'],
    });
    expect(p.sameAs).toEqual([
      'https://github.com/feralarcon1995',
      'https://www.linkedin.com/in/feralarcon1995/',
      'https://x.com/medicenferpy',
    ]);
    expect(find(graph, 'WebSite')).toMatchObject({
      inLanguage: ['en', 'es'],
      publisher: { '@id': 'https://example.com/#person' },
    });
    expect(find(graph, 'ProfilePage')).toMatchObject({
      url: 'https://example.com/es',
      inLanguage: 'es',
      mainEntity: { '@id': 'https://example.com/#person' },
      primaryImageOfPage: { '@type': 'ImageObject', url: 'https://example.com/es/opengraph-image/default' },
    });
  });
});

describe('buildProjectGraph', () => {
  const graph = buildProjectGraph({
    siteUrl,
    locale: 'en',
    id: 'alpha',
    name: 'Alpha',
    description: 'A project',
    image: '/images/a.png',
    year: '2025-2026',
    technologies: ['React'],
    homeName: 'Home',
    person,
  });

  it('adds breadcrumbs and a CreativeWork authored by the person', () => {
    const crumbs = find(graph, 'BreadcrumbList') as { itemListElement: Array<Record<string, unknown>> };
    expect(crumbs.itemListElement.map((i) => i.name)).toEqual(['Home', 'Alpha']);
    expect(crumbs.itemListElement[1].item).toBe('https://example.com/projects/alpha');
    expect(find(graph, 'CreativeWork')).toMatchObject({
      name: 'Alpha',
      url: 'https://example.com/projects/alpha',
      image: 'https://example.com/images/a.png',
      dateCreated: '2025',
      author: { '@id': 'https://example.com/#person' },
      keywords: 'React',
    });
    expect(find(graph, 'Person')).toBeDefined();
  });
});

describe('buildJournalGraph', () => {
  const graph = buildJournalGraph({
    siteUrl,
    locale: 'es',
    slug: 'acme',
    headline: 'Acme · Bitácora',
    description: 'Did things',
    image: '/images/acme.webp',
    organization: { name: 'Acme', url: 'https://acme.test', logo: '/images/acme-logo.jpg' },
    date: 'Jun 2024 - Currently',
    homeName: 'Inicio',
    person,
  });

  it('adds an Article with datePublished when parseable', () => {
    expect(find(graph, 'Article')).toMatchObject({
      headline: 'Acme · Bitácora',
      datePublished: '2024-06',
      url: 'https://example.com/es/journal/acme',
      inLanguage: 'es',
      image: 'https://example.com/images/acme.webp',
      author: { '@id': 'https://example.com/#person' },
      about: { '@type': 'Organization', name: 'Acme', logo: { url: 'https://example.com/images/acme-logo.jpg' } },
    });
  });

  it('omits datePublished when the date cannot be parsed', () => {
    const g = buildJournalGraph({ ...{ siteUrl, locale: 'en' as const, slug: 's', headline: 'h', description: 'd', image: '/i.png', homeName: 'Home', person }, date: 'n/a' });
    expect(find(g, 'Article')).not.toHaveProperty('datePublished');
  });
});

describe('serializeJsonLd', () => {
  it('escapes < so it cannot close the script tag', () => {
    const out = serializeJsonLd({ a: '</script><b>' });
    expect(out).not.toContain('<');
    expect(JSON.parse(out)).toEqual({ a: '</script><b>' });
  });
});
