import { useMemo } from 'react';
import { projectData, type Project } from '@/data/projectsData';
import { journalExperiences, type JournalExperience } from '@/data/journalExperiences';
import { useLocale } from '@/i18n';
import { localizeJournalList, localizeProjects } from './localize';

export function useLocalizedProjects(): Project[] {
  const locale = useLocale();
  return useMemo(() => localizeProjects(projectData, locale), [locale]);
}

export function useLocalizedJournal(): JournalExperience[] {
  const locale = useLocale();
  return useMemo(() => localizeJournalList(journalExperiences, locale), [locale]);
}
