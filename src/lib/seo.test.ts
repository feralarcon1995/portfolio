import { describe, expect, it } from 'vitest';
import { buildPageMetadata } from './seo';

const base = 'https://example.com';

describe('buildPageMetadata', () => {
  const meta = buildPageMetadata({
    siteUrl: base,
    locale: 'es',
    path: '/projects/alpha',
    title: 'Alpha',
    description: 'Desc',
    image: `${base}/img.png`,
    type: 'article',
    siteName: 'Site',
  });

  it('suffixes the title and sets description', () => {
    expect(meta.title).toEqual({ absolute: 'Alpha — Fernando Alarcón' });
    expect(meta.description).toBe('Desc');
  });

  it('sets canonical per locale plus hreflang alternates and x-default', () => {
    expect(meta.alternates?.canonical).toBe('https://example.com/es/projects/alpha');
    expect(meta.alternates?.languages).toEqual({
      en: 'https://example.com/projects/alpha',
      es: 'https://example.com/es/projects/alpha',
      'x-default': 'https://example.com/projects/alpha',
    });
  });

  it('sets open graph and twitter equivalents', () => {
    expect(meta.openGraph).toMatchObject({
      type: 'article',
      url: 'https://example.com/es/projects/alpha',
      title: 'Alpha — Fernando Alarcón',
      locale: 'es_AR',
      alternateLocale: ['en_US'],
      images: [`${base}/img.png`],
      siteName: 'Site',
    });
    expect(meta.twitter).toMatchObject({
      card: 'summary_large_image',
      site: '@medicenferpy',
      creator: '@medicenferpy',
      images: [`${base}/img.png`],
    });
  });

  it('leaves images to the file convention when none is given', () => {
    const m = buildPageMetadata({ siteUrl: base, locale: 'en', path: '/', title: 'T', description: 'd' });
    expect(m.openGraph).not.toHaveProperty('images');
    expect(m.twitter).not.toHaveProperty('images');
  });

  it('caps descriptions at 160 characters', () => {
    const m = buildPageMetadata({ siteUrl: base, locale: 'en', path: '/', title: 'T', description: 'word '.repeat(80) });
    expect((m.description as string).length).toBeLessThanOrEqual(160);
  });

  it('uses a bare origin for the home canonical in the default locale', () => {
    const home = buildPageMetadata({
      siteUrl: base,
      locale: 'en',
      path: '/',
      title: 'Portfolio',
      description: 'd',
    });
    expect(home.alternates?.canonical).toBe('https://example.com');
    expect(home.alternates?.languages?.es).toBe('https://example.com/es');
  });
});
