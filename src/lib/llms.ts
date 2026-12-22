import { SOCIAL_PROFILES } from '@/lib/structured-data';

export type LlmsInput = {
  siteUrl: string;
  email: string;
  projects: Array<{ id: string; title: string; summary: string; category: string; year: string }>;
  experiences: Array<{ slug: string; company: string; title: string; date: string; description: string }>;
};

const firstSentence = (text: string) => (text.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? text).trim();

/** llms.txt (https://llmstxt.org): a concise, link-first summary of the site for LLM crawlers. */
export function buildLlmsTxt({ siteUrl, email, projects, experiences }: LlmsInput): string {
  const lines = [
    '# Fernando Alarcon',
    '',
    '> Frontend and Fullstack Developer based in Buenos Aires, Argentina (born 1995). Builds fast, accessible web products with React, Next.js, TypeScript and AWS serverless. Also known online as medicenferpy.',
    '',
    'This is the personal portfolio of Fernando Alarcon. Content is available in English and Spanish (`/es`).',
    '',
    '## About',
    '',
    `- [Home (English)](${siteUrl}): Bio, skills, experience timeline, projects and contact form`,
    `- [Inicio (Español)](${siteUrl}/es): Same content in Spanish`,
    '',
    '## Projects',
    '',
    ...projects.map((p) => `- [${p.title}](${siteUrl}/projects/${p.id}): ${p.summary} (${p.category}, ${p.year})`),
    '',
    '## Experience',
    '',
    ...experiences.map(
      (e) => `- [${e.company} — ${e.title}](${siteUrl}/journal/${e.slug}): ${e.date}. ${firstSentence(e.description)}`,
    ),
    '',
    '## Contact',
    '',
    `- Email: ${email}`,
    `- Location: Buenos Aires, Argentina`,
    ...SOCIAL_PROFILES.map((url) => `- ${url}`),
    '',
  ];
  return lines.join('\n');
}
