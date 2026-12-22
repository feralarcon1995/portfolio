import { describe, expect, it } from 'vitest';
import { buildSitemapEntries, buildSitemapXml } from './sitemap';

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

  it('renders valid xml with hreflang alternates', () => {
    const xml = buildSitemapXml(input);
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toContain('<loc>https://example.com/es/projects/beta</loc>');
    expect(xml).toContain('hreflang="es" href="https://example.com/es/projects/beta"');
    expect(xml).toContain('hreflang="en" href="https://example.com/projects/beta"');
    expect(xml).toContain('hreflang="x-default" href="https://example.com/projects/beta"');
    expect((xml.match(/<url>/g) ?? []).length).toBe(10);
  });
});
