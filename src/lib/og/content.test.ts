import { describe, expect, it } from 'vitest';
import { buildOgContent, truncate } from './content';

describe('truncate', () => {
  it('keeps short text and ellipsizes long text on a word boundary', () => {
    expect(truncate('short', 20)).toBe('short');
    const out = truncate('one two three four five six seven', 15);
    expect(out.endsWith('…')).toBe(true);
    expect(out.length).toBeLessThanOrEqual(15);
    expect(out).toBe('one two three…');
  });
});

describe('buildOgContent', () => {
  it('builds locale-specific home copy', () => {
    const en = buildOgContent({ kind: 'home', locale: 'en' });
    const es = buildOgContent({ kind: 'home', locale: 'es' });
    expect(en.title).toBe('Fernando Alarcón');
    expect(en.eyebrow).toBe('Portfolio');
    expect(en.subtitle).toBe('Frontend & Fullstack Developer — Buenos Aires, Argentina');
    expect(es.subtitle).toBe('Desarrollador Frontend y Fullstack — Buenos Aires, Argentina');
    expect(en.domain).toBe('feralarcon.com.ar');
  });

  it('builds project content with category and role', () => {
    const c = buildOgContent({
      kind: 'project',
      locale: 'en',
      title: 'Gastando',
      category: 'Full Stack Development',
      role: 'Full Stack Developer',
      year: '2025-2026',
    });
    expect(c.eyebrow).toBe('Full Stack Development');
    expect(c.title).toBe('Gastando');
    expect(c.subtitle).toBe('Full Stack Developer · 2025-2026');
  });

  it('builds journal content with company and role', () => {
    const c = buildOgContent({
      kind: 'journal',
      locale: 'es',
      title: 'Fullstack Developer',
      company: 'Banco Comafi',
      date: 'Jun 2024 - Actualidad',
    });
    expect(c.eyebrow).toBe('Bitácora');
    expect(c.title).toBe('Banco Comafi');
    expect(c.subtitle).toBe('Fullstack Developer · Jun 2024 - Actualidad');
  });

  it('truncates very long titles', () => {
    const c = buildOgContent({ kind: 'project', locale: 'en', title: 'x '.repeat(60), category: 'c', role: 'r', year: '1' });
    expect(c.title.length).toBeLessThanOrEqual(48);
  });
});
