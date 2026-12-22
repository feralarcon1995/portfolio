import { journalExperiences } from '@/data/journalExperiences';
import { projectData } from '@/data/projectsData';
import { buildLlmsTxt } from '@/lib/llms';
import { CONTACT_EMAIL } from '@/lib/site';
import { getSiteUrl } from '@/lib/siteUrl';

export const dynamic = 'force-static';

export function GET() {
  const body = buildLlmsTxt({
    siteUrl: getSiteUrl(),
    email: CONTACT_EMAIL,
    projects: projectData,
    experiences: journalExperiences,
  });
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
