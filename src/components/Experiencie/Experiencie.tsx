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

    // Hover: the company logo trails the pointer on its side, with inertia and a velocity-driven distortion
    // (stretch along the motion, skew and tilt), so it feels dragged through the page and settles flat at rest.
    mm.add(FINE_POINTER, () => {
      const list = scope.querySelector<HTMLElement>('[data-journal-list]')
      const preview = scope.querySelector<HTMLElement>('[data-journal-preview]')
      const card = scope.querySelector<HTMLElement>('[data-journal-preview-card]')
      const images = gsap.utils.toArray<HTMLElement>('[data-journal-preview-img]', scope)
      if (!list || !preview || !card) return

      /** Gap between the pointer and the card's near edge. */
      const GAP = 56
      gsap.set(preview, { yPercent: -50 })
      gsap.set(card, { scale: 0.6, opacity: 0 })
      gsap.set(images, { opacity: 0 })

      const pointer = { x: 0, y: 0 }
      const pos = { x: 0, y: 0 }
      const fx = { rotation: 0, skewX: 0, scaleX: 1, scaleY: 1 }
      let visible = false
      let running = false

      const targetX = () => {
        const size = preview.offsetWidth
        // On the right of the pointer; flips to the left near the viewport's right edge.
        return pointer.x + GAP + size > window.innerWidth - 8 ? pointer.x - GAP - size : pointer.x + GAP
      }

      const tick = (_time: number, delta: number) => {
        const frames = (delta * 60) / 1000
        const lerp = (amount: number) => 1 - Math.pow(1 - amount, frames)
        const prevX = pos.x
        const prevY = pos.y
        pos.x += (targetX() - pos.x) * lerp(0.16)
        pos.y += (pointer.y - pos.y) * lerp(0.16)
        // Velocity in px per 60fps frame.
        const vx = (pos.x - prevX) / Math.max(frames, 0.001)
        const vy = (pos.y - prevY) / Math.max(frames, 0.001)
        const speed = Math.hypot(vx, vy)
        const clamp = gsap.utils.clamp
        const k = lerp(0.2)
        fx.rotation += (clamp(-12, 12, vx * 0.5) - fx.rotation) * k
        fx.skewX += (clamp(-16, 16, -vx * 0.7) - fx.skewX) * k
        fx.scaleX += (1 + clamp(0, 0.22, speed * 0.008) - fx.scaleX) * k
        fx.scaleY += (1 - clamp(0, 0.1, speed * 0.004) - fx.scaleY) * k
        gsap.set(preview, { x: pos.x, y: pos.y })
        gsap.set(card, fx)
        // Stop the loop once hidden and settled.
        if (!visible && speed < 0.05 && Number(gsap.getProperty(card, 'opacity')) === 0) stop()
      }
      const start = () => {
        if (running) return
        running = true
        gsap.ticker.add(tick)
      }
      const stop = () => {
        running = false
        gsap.ticker.remove(tick)
      }
      const onMove = (event: PointerEvent) => {
        pointer.x = event.clientX
        pointer.y = event.clientY
      }

      const show = (index: number, event: PointerEvent) => {
        onMove(event)
        gsap.to(images, { opacity: (i: number) => (i === index ? 1 : 0), duration: 0.3, ease: 'power2.out', overwrite: 'auto' })
        if (visible) return
        visible = true
        if (!running) {
          // Appear right where it belongs instead of flying in from the last spot.
          pos.x = targetX()
          pos.y = pointer.y
        }
        start()
        gsap.to(card, { scale: 1, opacity: 1, duration: 0.5, ease: 'expo.out', overwrite: 'auto' })
      }
      const hide = () => {
        visible = false
        gsap.to(card, { scale: 0.6, opacity: 0, duration: 0.35, ease: 'power2.in', overwrite: 'auto' })
      }

      const rows = Array.from(list.querySelectorAll<HTMLElement>('[data-journal-row]'))
      const cleanups: Array<() => void> = []
      rows.forEach((row, index) => {
        const enter = (event: PointerEvent) => show(index, event)
        row.addEventListener('pointerenter', enter)
        cleanups.push(() => row.removeEventListener('pointerenter', enter))
      })
      list.addEventListener('pointerleave', hide)
      window.addEventListener('pointermove', onMove, { passive: true })
      cleanups.push(() => {
        list.removeEventListener('pointerleave', hide)
        window.removeEventListener('pointermove', onMove)
        stop()
        gsap.killTweensOf([card, ...images])
        gsap.set([preview, card, ...images], { clearProps: 'all' })
      })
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
                <span data-journal-lane className={styles.lane} aria-hidden="true" />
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

        {/* Outer layer follows the pointer; the card inside carries the distortion and the show/hide scale. */}
        <div data-journal-preview className={styles.preview} aria-hidden="true">
          <div data-journal-preview-card className={styles.previewCard}>
            <div className={styles.previewLogo}>
              {entries.map((exp) => (
                <Image
                  key={exp.slug}
                  data-journal-preview-img
                  src={exp.thumbnail}
                  alt=""
                  fill
                  sizes="200px"
                  className={`${styles.previewImage} ${exp.thumbnailFit === 'contain' ? styles.previewContain : ''}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
