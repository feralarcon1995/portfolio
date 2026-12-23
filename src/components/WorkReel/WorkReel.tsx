'use client'

import { useRef } from 'react'
import Image from 'next/image'
import { format } from '@/i18n'
import { useT } from '@/i18n/client'
import { EASE_OUT, MQ } from '@/lib/motion/motion'
import { useGsap } from '@/lib/motion/use-gsap'
import styles from './workReel.module.scss'

const COLUMNS = 4
/** Shots per column (repeated from the pool), enough to overfill the tilted stage at every viewport. */
const PER_COLUMN = 8
/** Each column travels this far (yPercent of its own height) across the section's pass. */
const TRAVEL = 10

/** Deal the pool round-robin into columns, then repeat each column (offset per column) up to PER_COLUMN. */
function toColumns(shots: string[]): string[][] {
  return Array.from({ length: COLUMNS }, (_, c) => {
    const own = shots.filter((_, i) => i % COLUMNS === c)
    const base = own.length > 0 ? own : shots
    return Array.from({ length: PER_COLUMN }, (_, i) => base[(i + c) % base.length])
  })
}

/**
 * Intro to the selected-work section: tilted columns of project shots drift in opposite directions while the
 * page scrolls past, under a short statement. Images are only ever shown at (or below) their rendered size, so
 * nothing is upscaled. Phones show the two middle columns. Static under reduced motion.
 */
export default function WorkReel({ shots, count, since }: { shots: string[]; count: number; since: number }) {
  const t = useT()
  const ref = useRef<HTMLElement>(null)
  const columns = toColumns(shots)

  useGsap(ref, ({ gsap, mm, scope }) => {
    mm.add(MQ.motion, () => {
      gsap.utils.toArray<HTMLElement>('[data-reel-column]', scope).forEach((column, i) => {
        const down = i % 2 === 1
        gsap.fromTo(
          column,
          { yPercent: down ? -TRAVEL : TRAVEL },
          {
            yPercent: down ? TRAVEL : -TRAVEL,
            ease: 'none',
            scrollTrigger: { trigger: scope, start: 'top bottom', end: 'bottom top', scrub: true },
          },
        )
      })

      gsap.from('[data-reel-line]', {
        yPercent: 110,
        duration: 1.1,
        stagger: 0.12,
        ease: EASE_OUT,
        scrollTrigger: { trigger: scope, start: 'top 55%', once: true },
      })
      gsap.from('[data-reel-meta]', {
        opacity: 0,
        y: 16,
        duration: 0.8,
        delay: 0.35,
        ease: EASE_OUT,
        scrollTrigger: { trigger: scope, start: 'top 55%', once: true },
      })
    })
  })

  if (shots.length === 0) return null

  return (
    <section ref={ref} data-bg="ink" className={styles.section}>
      <div className={styles.stage} aria-hidden="true">
        {columns.map((column, c) => (
          <div key={c} data-reel-column className={styles.column}>
            {column.map((src, i) => (
              <div key={`${src}-${i}`} className={styles.shot}>
                <Image src={src} alt="" fill sizes="(max-width: 767px) 75vw, 36vw" quality={75} className={styles.image} />
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className={styles.intro}>
        <p className={styles.statement}>
          <span className={styles.lineMask}>
            <span data-reel-line className={styles.line}>
              {t.workIntro.lineStart}
            </span>
          </span>
          <span className={styles.lineMask}>
            <span data-reel-line className={`${styles.line} ${styles.accent}`}>
              {t.workIntro.lineAccent}
            </span>
          </span>
        </p>
        <p data-reel-meta className={styles.meta}>
          {format(t.workIntro.meta, { n: count, year: since })}
        </p>
      </div>
    </section>
  )
}
