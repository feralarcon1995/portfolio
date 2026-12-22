import { describe, expect, it } from 'vitest';
import { buildLlmsTxt } from './llms';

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
});
