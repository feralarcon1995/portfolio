import { journalExperiences } from '@/data/journalExperiences';
import { projectData } from '@/data/projectsData';
import { CONTACT_EMAIL } from '@/lib/site';
import { collectTechnologies, type PersonInput } from '@/lib/structured-data';

/** Person details derived from the portfolio data (email, skills, current employer). */
export function getPersonInput(): PersonInput {
  const current = journalExperiences.find((e) => /currently|present/i.test(e.date));
  return {
    email: CONTACT_EMAIL,
    knowsAbout: collectTechnologies(projectData),
    ...(current ? { currentCompany: { name: current.company, url: current.link_company } } : {}),
  };
}
