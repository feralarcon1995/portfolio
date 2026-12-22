import type { Project } from '@/data/projectsData';
import type { JournalExperience } from '@/data/journalExperiences';
import { projectsEs, type ProjectOverride } from '@/data/i18n/projectsData.es';
import { journalEs, type JournalOverride } from '@/data/i18n/journalExperiences.es';
import { DEFAULT_LOCALE, type Locale } from './locale';

type Overrides<T> = Record<string, T>;

const projectOverrides: Partial<Record<Locale, Overrides<ProjectOverride>>> = { es: projectsEs };
const journalOverrides: Partial<Record<Locale, Overrides<JournalOverride>>> = { es: journalEs };

/** Item-by-item merge: keeps the original length and falls back to the original per index. */
function mergeList<T>(original: T[], override: Array<T | undefined> | undefined): T[] {
  if (!override) return original;
  return original.map((item, i) => override[i] ?? item);
}

/** Next.js getStaticProps cannot serialize `undefined`, so drop keys that resolved to it. */
function dropUndefined<T extends object>(value: T): T {
  return Object.fromEntries(Object.entries(value).filter(([, v]) => v !== undefined)) as T;
}

export function localizeProject(
  project: Project,
  locale: Locale,
  overrides: Overrides<ProjectOverride> | undefined = projectOverrides[locale],
): Project {
  if (locale === DEFAULT_LOCALE) return project;
  const o = overrides?.[project.id];
  if (!o) return project;

  return dropUndefined({
    ...project,
    category: o.category ?? project.category,
    summary: o.summary ?? project.summary,
    description: o.description ?? project.description,
    text: mergeList(project.text, o.text),
    solutionParagraphs: project.solutionParagraphs
      ? mergeList(project.solutionParagraphs, o.solutionParagraphs)
      : project.solutionParagraphs,
    solutionAccentPhrase: o.solutionAccentPhrase ?? project.solutionAccentPhrase,
    features: project.features.map((f, i) => ({
      title: o.features?.[i]?.title ?? f.title,
      description: o.features?.[i]?.description ?? f.description,
    })),
    highlights: mergeList(project.highlights, o.highlights),
    challenges: project.challenges ? mergeList(project.challenges, o.challenges) : project.challenges,
    role: o.role ?? project.role,
    duration: o.duration ?? project.duration,
    heroKicker: o.heroKicker ?? project.heroKicker,
    visualQuote: o.visualQuote ?? project.visualQuote,
    overviewBody: o.overviewBody ?? project.overviewBody,
    images: project.images.map((img, i) => ({ ...img, alt: o.imageAlts?.[i] ?? img.alt })),
  });
}

export function localizeProjects(
  projects: Project[],
  locale: Locale,
  overrides?: Overrides<ProjectOverride>,
): Project[] {
  return projects.map((p) => localizeProject(p, locale, overrides ?? projectOverrides[locale]));
}

export function localizeJournal(
  entry: JournalExperience,
  locale: Locale,
  overrides: Overrides<JournalOverride> | undefined = journalOverrides[locale],
): JournalExperience {
  if (locale === DEFAULT_LOCALE) return entry;
  const o = overrides?.[entry.slug];
  if (!o) return entry;

  return {
    ...entry,
    title: o.title ?? entry.title,
    date: o.date ?? entry.date,
    description: o.description ?? entry.description,
    bodyParagraphs: mergeList(entry.bodyParagraphs, o.bodyParagraphs),
    location: o.location ?? entry.location,
    testimonials: entry.testimonials.map((t) => ({
      ...t,
      position: o.testimonials?.[t.id]?.position ?? t.position,
      quote: o.testimonials?.[t.id]?.quote ?? t.quote,
    })),
  };
}

export function localizeJournalList(
  entries: JournalExperience[],
  locale: Locale,
  overrides?: Overrides<JournalOverride>,
): JournalExperience[] {
  return entries.map((e) => localizeJournal(e, locale, overrides ?? journalOverrides[locale]));
}
