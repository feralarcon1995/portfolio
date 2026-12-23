import { describe, expect, it } from 'vitest';
import { buildLlmsFullTxt, buildLlmsTxt } from './llms';

const out = buildLlmsTxt({
  siteUrl: 'https://example.com',
  email: 'me@example.com',
  projects: [{ id: 'alpha', title: 'Alpha', summary: 'First app', category: 'Web', year: '2025' }],
  experiences: [{ slug: 'acme', company: 'Acme', title: 'Dev', date: 'Jun 2024 - Currently', description: 'Built things. More text.' }],
});

describe('buildLlmsTxt', () => {
  it('follows the llmstxt.org shape: H1, blockquote summary, H2 sections with link lists', () => {
    const lines = out.split('\n');
    expect(lines[0]).toBe('# Fernando Alarcon');
    expect(lines[2].startsWith('> ')).toBe(true);
    expect(out).toContain('## Projects');
    expect(out).toContain('- [Alpha](https://example.com/projects/alpha): First app (Web, 2025)');
    expect(out).toContain('## Experience');
    expect(out).toContain('- [Acme — Dev](https://example.com/journal/acme): Jun 2024 - Currently. Built things.');
  });

  it('includes contact and location', () => {
    expect(out).toContain('Buenos Aires, Argentina');
    expect(out).toContain('me@example.com');
    expect(out).toContain('https://github.com/feralarcon1995');
    expect(out).toContain('https://example.com/es');
  });

  it('links the full version, the sitemap and Spanish pages, and never mentions a contact form', () => {
    expect(out).toContain('https://example.com/llms-full.txt');
    expect(out).toContain('https://example.com/sitemap.xml');
    expect(out).toContain('https://example.com/es/projects/alpha');
    expect(out).toContain('https://example.com/es/journal/acme');
    expect(out.toLowerCase()).not.toContain('contact form');
  });
});

describe('buildLlmsFullTxt', () => {
  const full = buildLlmsFullTxt({
    siteUrl: 'https://example.com',
    email: 'me@example.com',
    projects: [
      {
        id: 'alpha',
        title: 'Alpha',
        summary: 'First app',
        category: 'Web',
        year: '2025',
        description: 'Long alpha text.',
        role: 'Dev',
        technologies: ['React', { name: 'Next.js' }],
        live: 'https://alpha.test',
      },
    ],
    experiences: [
      {
        slug: 'acme',
        company: 'Acme',
        title: 'Dev',
        date: 'Jun 2024 - Currently',
        description: 'Built things.',
        bodyParagraphs: ['Paragraph one.'],
        location: 'Buenos Aires, AR',
      },
    ],
  });

  it('inlines the full text of projects and experience plus contact channels', () => {
    expect(full.split('\n')[0]).toBe('# Fernando Alarcon');
    expect(full).toContain('### Acme — Dev');
    expect(full).toContain('Paragraph one.');
    expect(full).toContain('- Technologies: React, Next.js');
    expect(full).toContain('Long alpha text.');
    expect(full).toContain('me@example.com');
  });
});
