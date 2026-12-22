'use client'

import { useRef } from 'react'
import Image from 'next/image'
import Link from '@/components/LocaleLink/LocaleLink'
import Shape from '@/components/motion/Shape'
import SplitWords from '@/components/motion/SplitWords'
import type { JournalExperience } from '@/data/journalExperiences'
import { useT } from '@/i18n/client'
import { MQ } from '@/lib/motion/motion'
import { FINE_POINTER } from '@/lib/motion/pointer-fx'
import { useGsap } from '@/lib/motion/use-gsap'
import styles from './style.module.scss'

const pad = (n: number) => String(n).padStart(2, '0')

/**
 * Journal index. Every row is one big link (stretched-link pattern: the company name is the real <a>,
 * its ::after covers the whole row). Details are plain content: always visible on touch / small screens,
 * revealed on hover or keyboard focus on desktop, so nothing needs a click before the row can be opened.
 */
export default function Experiencie({ entries }: { entries: JournalExperience[] }) {
  const t = useT()
  const rootRef = useRef<HTMLElement>(null)

  useGsap(rootRef, ({ gsap, mm, scope }) => {
    // Rows rise in one after the other; hairlines draw from the left.
    mm.add(MQ.motion, () => {
      gsap.from('[data-journal-row]', {
        opacity: 0,
        y: 36,
        duration: 1,
        ease: 'expo.out',
        stagger: 0.1,
        scrollTrigger: { trigger: '[data-journal-list]', start: 'top 85%', once: true },
      })
      gsap.from('[data-journal-rule]', {
        scaleX: 0,
        transformOrigin: 'left center',
        duration: 1.4,
        ease: 'expo.out',
        scrollTrigger: { trigger: scope, start: 'top 80%', once: true },
      })
    })

    // Hover: a preview of the company follows the pointer while a row is hovered.
    mm.add(FINE_POINTER, () => {
      const list = scope.querySelector<HTMLElement>('[data-journal-list]')
      const preview = scope.querySelector<HTMLElement>('[data-journal-preview]')
      const images = gsap.utils.toArray<HTMLElement>('[data-journal-preview-img]', scope)
      if (!list || !preview) return

      gsap.set(preview, { xPercent: 0, yPercent: -50, scale: 0.6, opacity: 0, rotation: -4 })
      gsap.set(images, { opacity: 0 })
      const moveX = gsap.quickTo(preview, 'x', { duration: 0.6, ease: 'power3' })
      const moveY = gsap.quickTo(preview, 'y', { duration: 0.6, ease: 'power3' })
      const rotate = gsap.quickTo(preview, 'rotation', { duration: 0.6, ease: 'power3' })
      let lastX = 0
      let visible = false
      // The preview sits beside the pointer (never under it) and flips left near the right edge, so it does not hide the row text next to the cursor.
      const GAP = 40
      const side = (clientX: number) => {
        const width = preview.offsetWidth
        return clientX + GAP + width > window.innerWidth - 16 ? clientX - GAP - width : clientX + GAP
      }

      const show = (index: number) => {
        gsap.to(images, { opacity: (i: number) => (i === index ? 1 : 0), duration: 0.35, ease: 'power2.out', overwrite: 'auto' })
        if (!visible) {
          visible = true
          gsap.to(preview, { scale: 1, opacity: 1, duration: 0.6, ease: 'expo.out', overwrite: 'auto' })
        }
      }
      const hide = () => {
        visible = false
        gsap.to(preview, { scale: 0.6, opacity: 0, duration: 0.4, ease: 'power2.in', overwrite: 'auto' })
      }
      const onMove = (event: PointerEvent) => {
        if (!visible) {
          gsap.set(preview, { x: side(event.clientX), y: event.clientY })
          lastX = event.clientX
        }
        moveX(side(event.clientX))
        moveY(event.clientY)
        rotate(Math.max(-8, Math.min(8, (event.clientX - lastX) * 0.4)))
        lastX = event.clientX
      }

      const rows = Array.from(list.querySelectorAll<HTMLElement>('[data-journal-row]'))
      const cleanups: Array<() => void> = []
      rows.forEach((row, index) => {
        const enter = () => show(index)
        row.addEventListener('pointerenter', enter)
        row.addEventListener('pointermove', onMove)
        row.addEventListener('pointerleave', hide)
        cleanups.push(() => {
          row.removeEventListener('pointerenter', enter)
          row.removeEventListener('pointermove', onMove)
          row.removeEventListener('pointerleave', hide)
        })
      })
      cleanups.push(() => gsap.set([preview, ...images], { clearProps: 'all' }))
      return () => cleanups.forEach((fn) => fn())
    })
  })

  return (
    <section ref={rootRef} id="experiencie" data-bg="ink" data-curtain-over className={styles.container}>
      <div className={styles.inner}>
        <div className={styles.header}>
          <span className={styles.index}>{t.journal.outline1}</span>
          <span className={styles.kicker}>{t.journal.path}</span>
        </div>
        <span data-journal-rule className={styles.rule} aria-hidden="true" />

        <div className={styles.titleRow}>
          <SplitWords as="h2" text={t.journal.title} className={styles.title} />
          <span className={styles.count} aria-hidden="true">
            <Shape kind="half-circle" size="1em" />
            {pad(entries.length)}
          </span>
        </div>

        <ol data-journal-list className={styles.list} aria-label={t.journal.entriesLabel}>
          {entries.map((exp, index) => (
            <li key={exp.slug} data-journal-row className={styles.row}>
              <div className={styles.rowHead}>
                <span className={styles.no}>{pad(index + 1)}</span>
                <h3 className={styles.heading}>
                  <Link
                    href={`/journal/${exp.slug}`}
                    className={styles.link}
                    data-cursor
                    data-cursor-label={t.journal.open}
                  >
                    <span className={styles.linkText}>{exp.company}</span>
                  </Link>
                </h3>
                <span className={styles.role}>{exp.title}</span>
                <span className={styles.date}>{exp.date}</span>
                <span className={styles.place}>{exp.location}</span>
                <span className={styles.arrow} aria-hidden="true">
                  &rarr;
                </span>
              </div>
              <div className={styles.panel}>
                <div className={styles.panelInner}>
                  <p className={styles.description}>{exp.description}</p>
                  <p className={styles.meta}>
                    <span className={styles.metaLabel}>{t.journal.location}</span>
                    {exp.location}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ol>

        <div data-journal-preview className={styles.preview} aria-hidden="true">
          {entries.map((exp) => (
            <Image
              key={exp.slug}
              data-journal-preview-img
              src={exp.image}
              alt=""
              fill
              sizes="320px"
              className={styles.previewImage}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
