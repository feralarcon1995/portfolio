import { describe, expect, it } from 'vitest';
import { buildRobots } from './robots';

describe('buildRobots', () => {
  const robots = buildRobots('https://example.com');
  const rules = robots.rules as Array<{ userAgent: string; allow: string; disallow: string }>;

  it('allows everyone and explicitly allows AI crawlers, blocking only the API', () => {
    for (const ua of ['*', 'GPTBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended']) {
      expect(rules.find((r) => r.userAgent === ua)).toMatchObject({ allow: '/', disallow: '/api/' });
    }
  });

  it('declares sitemap and host', () => {
    expect(robots.sitemap).toBe('https://example.com/sitemap.xml');
    expect(robots.host).toBe('https://example.com');
  });
});
