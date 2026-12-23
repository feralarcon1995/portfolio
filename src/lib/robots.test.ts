import { describe, expect, it } from 'vitest';
import { buildRobots } from './robots';

describe('buildRobots', () => {
  const robots = buildRobots('https://example.com');
  const rules = robots.rules as Array<{ userAgent: string; allow: string }>;

  it('allows everyone and explicitly allows AI crawlers, blocking nothing', () => {
    for (const ua of ['*', 'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended', 'CCBot']) {
      expect(rules.find((r) => r.userAgent === ua)).toMatchObject({ allow: '/' });
      expect(rules.find((r) => r.userAgent === ua)).not.toHaveProperty('disallow');
    }
  });

  it('declares sitemap and host', () => {
    expect(robots.sitemap).toBe('https://example.com/sitemap.xml');
    expect(robots.host).toBe('https://example.com');
  });
});
