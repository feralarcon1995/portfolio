import { describe, expect, it } from 'vitest';
import { DEFAULT_LOCALE, LOCALES, localizedPath, normalizeLocale, stripLocalePrefix } from './locale';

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
});
