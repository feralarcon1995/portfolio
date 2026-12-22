import { describe, expect, it } from 'vitest';
import { resolveLocaleRoute } from './routing';

describe('resolveLocaleRoute', () => {
  it('rewrites unprefixed (default locale) paths to /en', () => {
    expect(resolveLocaleRoute('/')).toEqual({ type: 'rewrite', pathname: '/en' });
    expect(resolveLocaleRoute('/projects/x')).toEqual({ type: 'rewrite', pathname: '/en/projects/x' });
    expect(resolveLocaleRoute('/journal/y')).toEqual({ type: 'rewrite', pathname: '/en/journal/y' });
  });

  it('redirects explicit /en URLs to the unprefixed canonical URL', () => {
    expect(resolveLocaleRoute('/en')).toEqual({ type: 'redirect', pathname: '/' });
    expect(resolveLocaleRoute('/en/')).toEqual({ type: 'redirect', pathname: '/' });
    expect(resolveLocaleRoute('/en/projects/x')).toEqual({ type: 'redirect', pathname: '/projects/x' });
  });

  it('lets explicit /en metadata image URLs pass through without redirecting', () => {
    expect(resolveLocaleRoute('/en/opengraph-image')).toEqual({ type: 'next' });
    expect(resolveLocaleRoute('/en/projects/x/twitter-image')).toEqual({ type: 'next' });
  });

  it('lets /es URLs pass through', () => {
    expect(resolveLocaleRoute('/es')).toEqual({ type: 'next' });
    expect(resolveLocaleRoute('/es/projects/x')).toEqual({ type: 'next' });
  });

  it('does not confuse prefixes with similarly named segments', () => {
    expect(resolveLocaleRoute('/english')).toEqual({ type: 'rewrite', pathname: '/en/english' });
    expect(resolveLocaleRoute('/essay')).toEqual({ type: 'rewrite', pathname: '/en/essay' });
  });
});
