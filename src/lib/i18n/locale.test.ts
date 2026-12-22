import { describe, expect, it } from 'vitest';
import {
  DEFAULT_LOCALE,
  LOCALES,
  isLocale,
  localizePath,
  localizedPath,
  normalizeLocale,
  stripLocalePrefix,
} from './locale';

describe('locale helpers', () => {
  it('exposes en as default and es as the second locale', () => {
    expect(DEFAULT_LOCALE).toBe('en');
    expect(LOCALES).toEqual(['en', 'es']);
  });

  it('normalizes unknown or missing locales to en', () => {
    expect(normalizeLocale('es')).toBe('es');
    expect(normalizeLocale('fr')).toBe('en');
    expect(normalizeLocale(undefined)).toBe('en');
  });

  it('strips a locale prefix from a pathname', () => {
    expect(stripLocalePrefix('/es/projects/x')).toBe('/projects/x');
    expect(stripLocalePrefix('/es')).toBe('/');
    expect(stripLocalePrefix('/projects/x')).toBe('/projects/x');
    expect(stripLocalePrefix('/essay')).toBe('/essay');
  });

  it('builds localized paths without prefixing the default locale', () => {
    expect(localizedPath('en', '/projects/x')).toBe('/projects/x');
    expect(localizedPath('es', '/projects/x')).toBe('/es/projects/x');
    expect(localizedPath('es', '/')).toBe('/es');
    expect(localizedPath('en', '/')).toBe('/');
  });

  it('localizePath prefixes internal paths and keeps hash/query', () => {
    expect(localizePath('/projects/x', 'es')).toBe('/es/projects/x');
    expect(localizePath('/projects/x', 'en')).toBe('/projects/x');
    expect(localizePath('/#projects', 'es')).toBe('/es#projects');
    expect(localizePath('/#projects', 'en')).toBe('/#projects');
    expect(localizePath('/journal/a?x=1#top', 'es')).toBe('/es/journal/a?x=1#top');
  });

  it('localizePath leaves hash-only, external and already-prefixed targets alone', () => {
    expect(localizePath('#about', 'es')).toBe('#about');
    expect(localizePath('https://x.com/a', 'es')).toBe('https://x.com/a');
    expect(localizePath('mailto:a@b.c', 'es')).toBe('mailto:a@b.c');
    expect(localizePath('/es/projects/x', 'es')).toBe('/es/projects/x');
  });

  it('isLocale narrows only supported locales', () => {
    expect(isLocale('es')).toBe(true);
    expect(isLocale('fr')).toBe(false);
  });
});
