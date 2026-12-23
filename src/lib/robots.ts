import type { MetadataRoute } from 'next';

/** Search and AI crawlers that are explicitly welcome (GEO: generative engine optimization). */
export const AI_CRAWLERS = [
  // OpenAI: training, search index and user-initiated fetches
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  // Anthropic: training, search index, user-initiated fetches (+ legacy agents)
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'Claude-Web',
  'anthropic-ai',
  // Perplexity
  'PerplexityBot',
  'Perplexity-User',
  // Google (Gemini training opt-in token) and Apple (Apple Intelligence opt-in token)
  'Google-Extended',
  'Applebot-Extended',
  // Common Crawl
  'CCBot',
] as const;

export function buildRobots(siteUrl: string): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/' },
      ...AI_CRAWLERS.map((userAgent) => ({ userAgent, allow: '/' })),
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
