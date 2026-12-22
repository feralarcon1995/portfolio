import { describe, expect, it } from 'vitest';
import { projectData } from '@/data/projectsData';
import { journalExperiences } from '@/data/journalExperiences';
import { projectsEs } from '@/data/i18n/projectsData.es';
import { journalEs } from '@/data/i18n/journalExperiences.es';
import { localizeJournal, localizeJournalList, localizeProject, localizeProjects } from './localize';

describe('localizeProjects', () => {
  it('returns the original content for en', () => {
    expect(localizeProjects(projectData, 'en')).toEqual(projectData);
  });

  it('keeps the same ids, order and count for es', () => {
    const es = localizeProjects(projectData, 'es');
    expect(es.map((p) => p.id)).toEqual(projectData.map((p) => p.id));
    expect(es).toHaveLength(projectData.length);
  });

  it('stays JSON-serializable (no undefined keys) for getStaticProps', () => {
    localizeProjects(projectData, 'es').forEach((p) => {
      expect(JSON.parse(JSON.stringify(p))).toStrictEqual(p);
    });
    localizeJournalList(journalExperiences, 'es').forEach((e) => {
      expect(JSON.parse(JSON.stringify(e))).toStrictEqual(e);
    });
  });

  it('keeps non-text fields untouched', () => {
    const es = localizeProjects(projectData, 'es');
    es.forEach((p, i) => {
      const o = projectData[i];
      expect(p.title).toBe(o.title);
      expect(p.images.map((x) => x.src)).toEqual(o.images.map((x) => x.src));
      expect(p.colors).toEqual(o.colors);
      expect(p.next).toBe(o.next);
      expect(p.live).toBe(o.live);
      expect(p.technologies).toEqual(o.technologies);
      expect(p.secondary).toEqual(o.secondary);
      expect(p.features).toHaveLength(o.features.length);
      expect(p.highlights).toHaveLength(o.highlights.length);
      expect((p.challenges ?? []).length).toBe((o.challenges ?? []).length);
      expect(p.text).toHaveLength(o.text.length);
    });
  });

  it('translates text fields for every project', () => {
    const es = localizeProjects(projectData, 'es');
    es.forEach((p, i) => {
      expect(p.summary, p.id).not.toBe(projectData[i].summary);
      expect(p.features[0].title, p.id).not.toBe(projectData[i].features[0].title);
    });
  });

  it('has overrides only for existing ids', () => {
    const ids = new Set(projectData.map((p) => p.id));
    Object.keys(projectsEs).forEach((id) => expect(ids.has(id)).toBe(true));
    projectData.forEach((p) => expect(projectsEs[p.id], p.id).toBeDefined());
  });

  it('keeps the accent phrase inside the lead paragraph when en does', () => {
    const es = localizeProjects(projectData, 'es');
    es.forEach((p, i) => {
      const o = projectData[i];
      const lead = o.solutionParagraphs?.[0];
      if (o.solutionAccentPhrase && lead?.includes(o.solutionAccentPhrase)) {
        expect(p.solutionParagraphs?.[0].includes(p.solutionAccentPhrase ?? '\u0000'), p.id).toBe(true);
      }
    });
  });

  it('falls back to en per field when an override is missing', () => {
    const base = projectData[0];
    const result = localizeProject(base, 'es', { [base.id]: { summary: 'Solo resumen' } });
    expect(result.summary).toBe('Solo resumen');
    expect(result.description).toBe(base.description);
    expect(result.features).toEqual(base.features);
    const none = localizeProject(base, 'es', {});
    expect(none).toEqual(base);
  });

  it('falls back item by item inside arrays', () => {
    const base = projectData[0];
    const result = localizeProject(base, 'es', {
      [base.id]: { features: [{ title: 'Primero', description: 'desc' }] },
    });
    expect(result.features).toHaveLength(base.features.length);
    expect(result.features[0]).toEqual({ title: 'Primero', description: 'desc' });
    expect(result.features[1]).toEqual(base.features[1]);
  });
});

describe('localizeJournal', () => {
  it('returns the original content for en', () => {
    expect(localizeJournalList(journalExperiences, 'en')).toEqual(journalExperiences);
  });

  it('keeps slugs, order, stack and testimonial ids for es', () => {
    const es = localizeJournalList(journalExperiences, 'es');
    expect(es.map((e) => e.slug)).toEqual(journalExperiences.map((e) => e.slug));
    es.forEach((e, i) => {
      const o = journalExperiences[i];
      expect(e.company).toBe(o.company);
      expect(e.stack).toEqual(o.stack);
      expect(e.testimonials.map((t) => t.id)).toEqual(o.testimonials.map((t) => t.id));
      expect(e.testimonials.map((t) => t.author)).toEqual(o.testimonials.map((t) => t.author));
      expect(e.bodyParagraphs).toHaveLength(o.bodyParagraphs.length);
      expect(e.description, e.slug).not.toBe(o.description);
    });
  });

  it('has an override for each slug and none extra', () => {
    const slugs = new Set(journalExperiences.map((e) => e.slug));
    Object.keys(journalEs).forEach((s) => expect(slugs.has(s)).toBe(true));
    journalExperiences.forEach((e) => expect(journalEs[e.slug], e.slug).toBeDefined());
  });

  it('falls back to en for missing fields', () => {
    const base = journalExperiences[2];
    const result = localizeJournal(base, 'es', { [base.slug]: { title: 'Desarrollador' } });
    expect(result.title).toBe('Desarrollador');
    expect(result.description).toBe(base.description);
    expect(result.testimonials).toEqual(base.testimonials);
  });
});
