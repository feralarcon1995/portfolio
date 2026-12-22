import { describe, expect, it } from 'vitest';
import { buildSitemapEntries, buildSitemapRoutes } from './sitemap';

const input = {
  base: 'https://example.com',
  lastmod: '2026-01-01T00:00:00.000Z',
  projectIds: ['alpha', 'beta'],
  journalSlugs: ['one', 'two'],
};

describe('sitemap builder', () => {
  it('emits en and es URLs for home, every project and every journal slug', () => {
    const locs = buildSitemapEntries(input).map((e) => e.loc);
    const expected = [
      'https://example.com',
      'https://example.com/es',
      'https://example.com/projects/alpha',
      'https://example.com/es/projects/alpha',
      'https://example.com/projects/beta',
      'https://example.com/es/projects/beta',
      'https://example.com/journal/one',
      'https://example.com/es/journal/one',
      'https://example.com/journal/two',
      'https://example.com/es/journal/two',
    ];
    expect(locs.sort()).toEqual(expected.sort());
  });

  it('assigns priorities by section', () => {
    const entries = buildSitemapEntries(input);
    expect(entries.find((e) => e.loc === 'https://example.com')?.priority).toBe('1.0');
    expect(entries.find((e) => e.loc.endsWith('/es/projects/alpha'))?.priority).toBe('0.8');
    expect(entries.find((e) => e.loc.endsWith('/journal/one'))?.priority).toBe('0.7');
  });

  it('maps to Next sitemap routes with hreflang alternates', () => {
    const routes = buildSitemapRoutes(input);
    expect(routes).toHaveLength(10);
    const es = routes.find((r) => r.url === 'https://example.com/es/projects/beta');
    expect(es).toMatchObject({
      changeFrequency: 'monthly',
      priority: 0.8,
      alternates: {
        languages: {
          en: 'https://example.com/projects/beta',
          es: 'https://example.com/es/projects/beta',
          'x-default': 'https://example.com/projects/beta',
        },
      },
    });
    expect(es?.lastModified).toBe('2026-01-01T00:00:00.000Z');
    expect(routes.find((r) => r.url === 'https://example.com')?.priority).toBe(1);
  });

  it('attaches images only to paths that have them', () => {
    const routes = buildSitemapRoutes({
      ...input,
      imagesByPath: { '/projects/alpha': ['https://example.com/a.png'] },
    });
    expect(routes.find((r) => r.url === 'https://example.com/es/projects/alpha')?.images).toEqual([
      'https://example.com/a.png',
    ]);
    expect(routes.find((r) => r.url === 'https://example.com')).not.toHaveProperty('images');
  });
});
