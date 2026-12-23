import { SOCIAL_PROFILES } from '@/lib/structured-data';

export type LlmsInput = {
  siteUrl: string;
  email: string;
  projects: Array<{ id: string; title: string; summary: string; category: string; year: string }>;
  experiences: Array<{ slug: string; company: string; title: string; date: string; description: string }>;
};

export type LlmsFullInput = {
  siteUrl: string;
  email: string;
  projects: Array<
    LlmsInput['projects'][number] & {
      description: string;
      role: string;
      technologies: Array<string | { name: string }>;
      github?: string;
      live?: string;
    }
  >;
  experiences: Array<LlmsInput['experiences'][number] & { bodyParagraphs: string[]; location: string }>;
};

const SUMMARY =
  'Frontend Engineer based in Buenos Aires, Argentina, working on the web since 2020. Builds fast, accessible web products with React, Next.js, TypeScript and AWS serverless. Currently Fullstack Developer at Banco Comafi. Also known online as medicenferpy (Ferpy).';

const firstSentence = (text: string) => (text.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? text).trim();
const es = (siteUrl: string, path = '') => `${siteUrl}/es${path}`;
const techName = (t: string | { name: string }) => (typeof t === 'string' ? t : t.name);

function contactSection(email: string): string[] {
  return [
    '## Contact',
    '',
    `- Email: ${email}`,
    '- Location: Buenos Aires, Argentina',
    '- Languages: English, Spanish',
    ...SOCIAL_PROFILES.map((url) => `- ${url}`),
    '',
  ];
}

/** llms.txt (https://llmstxt.org): a concise, link-first summary of the site for LLM crawlers. */
export function buildLlmsTxt({ siteUrl, email, projects, experiences }: LlmsInput): string {
  const lines = [
    '# Fernando Alarcon',
    '',
    `> ${SUMMARY}`,
    '',
    'This is the personal portfolio of Fernando Alarcon. Every page is available in English (canonical, unprefixed paths) and Spanish (`/es`). A fuller plain-text version of this content is at ' +
      `${siteUrl}/llms-full.txt.`,
    '',
    '## About',
    '',
    `- [Home (English)](${siteUrl}): Bio, skills, experience timeline, selected projects and contact channels`,
    `- [Inicio (Español)](${es(siteUrl)}): Same content in Spanish`,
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
    ...contactSection(email),
    '## Optional',
    '',
    `- [Full content as plain text](${siteUrl}/llms-full.txt): Complete project and experience write-ups`,
    `- [Sitemap](${siteUrl}/sitemap.xml): All URLs with English and Spanish alternates`,
    ...projects.map((p) => `- [${p.title} (Español)](${es(siteUrl, `/projects/${p.id}`)})`),
    ...experiences.map((e) => `- [${e.company} (Español)](${es(siteUrl, `/journal/${e.slug}`)})`),
    '',
  ];
  return lines.join('\n');
}

/** llms-full.txt: the same structure as llms.txt with the full text of every project and experience inlined. */
export function buildLlmsFullTxt({ siteUrl, email, projects, experiences }: LlmsFullInput): string {
  const lines = [
    '# Fernando Alarcon',
    '',
    `> ${SUMMARY}`,
    '',
    `Canonical site: ${siteUrl} (English). Spanish version: ${es(siteUrl)}.`,
    '',
    '## Experience',
    '',
    ...experiences.flatMap((e) => [
      `### ${e.company} — ${e.title}`,
      '',
      `- Period: ${e.date}`,
      `- Location: ${e.location}`,
      `- URL: ${siteUrl}/journal/${e.slug}`,
      '',
      e.description,
      '',
      ...e.bodyParagraphs.flatMap((p) => [p, '']),
    ]),
    '## Projects',
    '',
    ...projects.flatMap((p) => [
      `### ${p.title}`,
      '',
      `- Category: ${p.category}`,
      `- Year: ${p.year}`,
      `- Role: ${p.role}`,
      `- Technologies: ${p.technologies.map(techName).join(', ')}`,
      `- URL: ${siteUrl}/projects/${p.id}`,
      ...(p.live ? [`- Live: ${p.live}`] : []),
      ...(p.github ? [`- Source: ${p.github}`] : []),
      '',
      p.description,
      '',
    ]),
    ...contactSection(email),
  ];
  return lines.join('\n');
}
