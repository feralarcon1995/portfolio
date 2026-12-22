'use client';

import { useRef } from 'react';
import LocaleLink from '@/components/LocaleLink/LocaleLink';
import { MagneticButton, Shape, SplitWords } from '@/components/motion';
import { useT } from '@/i18n/client';
import { MQ } from '@/lib/motion/motion';
import { useGsap } from '@/lib/motion/use-gsap';
import styles from './notFound.module.scss';

export type NotFoundProject = { id: string; title: string; category: string };

export default function NotFoundView({ projects }: { projects: NotFoundProject[] }) {
  const t = useT();
  const ref = useRef<HTMLElement>(null);

  useGsap(ref, ({ gsap, mm, scope }) => {
    mm.add(MQ.motion, () => {
      gsap.fromTo(
        scope.querySelectorAll('[data-nf-glyph]'),
        { yPercent: 115 },
        { yPercent: 0, duration: 1.2, ease: 'expo.out', stagger: 0.12, delay: 0.1 },
      );
      gsap.fromTo(
        scope.querySelectorAll('[data-nf-fade]'),
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.9, ease: 'expo.out', stagger: 0.08, delay: 0.5, clearProps: 'opacity,transform' },
      );
    });
  });

  return (
    <section ref={ref} className={styles.section} data-not-found>
      <div className={styles.inner}>
        <p className={styles.kicker}>{t.notFound.kicker}</p>

        <p className={styles.code} role="img" aria-label={t.notFound.code}>
          <span className={styles.mask}>
            <span data-nf-glyph className={styles.glyph}>
              4
            </span>
          </span>
          <span className={styles.mask}>
            <span data-nf-glyph className={`${styles.glyph} ${styles.zero}`}>
              <Shape kind="circle" size="0.74em" className={styles.circle} />
            </span>
          </span>
          <span className={styles.mask}>
            <span data-nf-glyph className={styles.glyph}>
              4
            </span>
          </span>
        </p>

        <div className={styles.row}>
          <div className={styles.copy}>
            <SplitWords as="h1" text={t.notFound.title} className={styles.title} start="top 100%" />
            <p className={styles.body} data-nf-fade>
              {t.notFound.body}
            </p>
            <div className={styles.actions} data-nf-fade>
              <MagneticButton href="/" tone="ink">
                {t.notFound.back}
              </MagneticButton>
              <MagneticButton href="/#projects" tone="outline">
                {t.notFound.work}
              </MagneticButton>
            </div>
          </div>

          <nav className={styles.featured} aria-label={t.notFound.featured} data-nf-fade>
            <p className={styles.featuredLabel}>{t.notFound.featured}</p>
            <ul className={styles.list}>
              {projects.map((project, index) => (
                <li key={project.id}>
                  <LocaleLink href={`/projects/${project.id}`} className={styles.item}>
                    <span className={styles.index}>{String(index + 1).padStart(2, '0')}</span>
                    <span className={styles.name}>{project.title}</span>
                    <span className={styles.category}>{project.category}</span>
                    <span className={styles.arrow} aria-hidden="true">
                      →
                    </span>
                  </LocaleLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </section>
  );
}
