'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import Link from '@/components/LocaleLink/LocaleLink'
import RevealImage from '@/components/motion/RevealImage'
import Shape from '@/components/motion/Shape'
import SplitWords from '@/components/motion/SplitWords'
import { formatProjectTechLabel, type Project } from '@/data/projectsData'
import { format } from '@/i18n'
import { useT } from '@/i18n/client'
import { MQ, getLenis } from '@/lib/motion/motion'
import { FINE_POINTER, wirePointerFx } from '@/lib/motion/pointer-fx'
import { useGsap } from '@/lib/motion/use-gsap'
import styles from './projects.module.scss'

type PinState = { start: number; end: number; distance: number } | null

const pad = (n: number) => String(n).padStart(2, '0')

function paintProgress(bar: HTMLElement | null, counter: HTMLElement | null, total: number, progress: number) {
  const clamped = Math.min(1, Math.max(0, progress))
  if (bar) bar.style.transform = `scaleX(${clamped})`
  if (counter) counter.textContent = pad(Math.min(total, Math.floor(clamped * total) + 1))
}

function cardTags(project: Project): string[] {
  const source = project.secondary.length ? project.secondary : project.technologies.map(formatProjectTechLabel)
  return source.slice(0, 4)
}

export default function Projects({ projects }: { projects: Project[] }) {
  const t = useT()
  const total = projects.length
  const sectionRef = useRef<HTMLElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<HTMLSpanElement>(null)
  const counterRef = useRef<HTMLSpanElement>(null)
  const pinRef = useRef<PinState>(null)
  const [filter, setFilter] = useState<string | null>(null)

  const categories = useMemo(() => Array.from(new Set(projects.map((p) => p.category))), [projects])

  // Mobile / reduced motion: the row scrolls natively, progress follows scrollLeft.
  useEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) return
    const onScroll = () => {
      if (pinRef.current) return
      const max = viewport.scrollWidth - viewport.clientWidth
      paintProgress(barRef.current, counterRef.current, total, max > 0 ? viewport.scrollLeft / max : 0)
    }
    viewport.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => viewport.removeEventListener('scroll', onScroll)
  }, [total])

  useGsap(sectionRef, ({ gsap, ScrollTrigger, mm, scope }) => {
    // Desktop: pinned horizontal scroll, driven by vertical scroll.
    mm.add(MQ.desktop, () => {
      const track = scope.querySelector<HTMLElement>('[data-projects-track]')
      if (!track) return
      const distance = () => Math.max(0, track.scrollWidth - window.innerWidth)

      // Card text rises once when its card enters the viewport. Position-based (not one ScrollTrigger per card):
      // jumping, anchors or a restored scroll position skip trigger start points and would leave cards invisible.
      const cards = Array.from(scope.querySelectorAll<HTMLElement>('[data-project-card]'))
      const revealed = new Set<HTMLElement>()
      gsap.set(scope.querySelectorAll('[data-card-text]'), { opacity: 0, y: 28 })
      const revealVisible = () => {
        cards.forEach((card) => {
          if (revealed.has(card)) return
          const rect = card.getBoundingClientRect()
          if (rect.left > window.innerWidth * 0.88 || rect.top > window.innerHeight * 0.92 || rect.bottom < 0) return
          revealed.add(card)
          gsap.to(card.querySelectorAll('[data-card-text]'), {
            opacity: 1,
            y: 0,
            duration: 0.9,
            stagger: 0.07,
            ease: 'expo.out',
            overwrite: true,
          })
        })
      }
      const scroll = gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: scope,
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          // Lower than the hero pin so the hero's spacing is measured first.
          refreshPriority: -1,
          onUpdate: (self) => {
            paintProgress(barRef.current, counterRef.current, total, self.progress)
            revealVisible()
          },
          onRefresh: (self) => {
            pinRef.current = { start: self.start, end: self.end, distance: distance() }
            revealVisible()
          },
        },
      })

      // Also reveal while the section scrolls into view, before the pin starts.
      ScrollTrigger.create({
        trigger: scope,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: revealVisible,
        onRefresh: revealVisible,
      })
      revealVisible()

      return () => {
        pinRef.current = null
        paintProgress(barRef.current, counterRef.current, total, 0)
      }
    })

    // Mobile: cards slide in once.
    mm.add(MQ.mobile, () => {
      gsap.from('[data-project-card]', {
        opacity: 0,
        x: 48,
        duration: 1,
        ease: 'expo.out',
        stagger: 0.08,
        scrollTrigger: { trigger: scope, start: 'top 70%', once: true },
      })
    })

    mm.add(MQ.motion, () => {
      gsap.from('[data-projects-rule]', {
        scaleX: 0,
        transformOrigin: 'left center',
        duration: 1.4,
        ease: 'expo.out',
        scrollTrigger: { trigger: scope, start: 'top 80%', once: true },
      })
    })

    mm.add(FINE_POINTER, () => wirePointerFx(gsap, scope))
  })

  /** Brings card `index` into view: scrubs the pinned timeline on desktop, scrolls the row natively otherwise. */
  const revealCard = useCallback((index: number, smooth: boolean) => {
    const viewport = viewportRef.current
    const card = viewport?.querySelectorAll<HTMLElement>('[data-project-card]')[index]
    if (!viewport || !card) return
    const pin = pinRef.current
    if (pin) {
      const first = viewport.querySelector<HTMLElement>('[data-project-card]')
      const offset = card.offsetLeft - (first?.offsetLeft ?? 0)
      const fraction = pin.distance > 0 ? Math.min(1, Math.max(0, offset / pin.distance)) : 0
      const y = pin.start + fraction * (pin.end - pin.start)
      const lenis = getLenis()
      if (lenis) lenis.scrollTo(y, { immediate: !smooth })
      else window.scrollTo({ top: y, behavior: smooth ? 'smooth' : 'auto' })
      return
    }
    viewport.scrollTo({
      left: card.offsetLeft - (viewport.clientWidth - card.offsetWidth) / 2,
      behavior: smooth ? 'smooth' : 'auto',
    })
  }, [])

  const selectFilter = (next: string | null) => {
    setFilter(next)
    if (!next) return
    const index = projects.findIndex((p) => p.category === next)
    if (index >= 0) revealCard(index, true)
  }

  const onCardFocus = (index: number, event: React.FocusEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const fits = rect.left >= 0 && rect.right <= window.innerWidth
    if (!fits) revealCard(index, false)
  }

  return (
    <section ref={sectionRef} id="projects" data-bg="paper" className={styles.container}>
      <div className={styles.head}>
        <div className={styles.topRow}>
          <span className={styles.index}>{t.projects.kicker}</span>
          <span className={styles.counter} aria-hidden="true">
            <span ref={counterRef} className={styles.counterNow}>
              01
            </span>
            <span className={styles.counterSep}> / </span>
            <span>{pad(total)}</span>
          </span>
        </div>
        <span data-projects-rule className={styles.rule} aria-hidden="true" />

        <div className={styles.titleRow}>
          <h2 className={styles.title}>
            <SplitWords as="span" text={t.projects.titleStart} />{' '}
            <SplitWords as="span" text={t.projects.titleAccent} className={styles.accent} />
          </h2>
          <p className={styles.note}>
            <Shape kind="plus" size="0.9em" />
            <span>{t.projects.layoutNote}</span>
            <span className="sr-only">{format(t.projects.count, { n: total })}</span>
          </p>
        </div>

        <div className={styles.filters} role="group" aria-label={t.projects.filterLabel}>
          <button
            type="button"
            className={styles.chip}
            aria-pressed={filter === null}
            onClick={() => selectFilter(null)}
          >
            {t.projects.filterAll}
          </button>
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={styles.chip}
              aria-pressed={filter === category}
              onClick={() => selectFilter(filter === category ? null : category)}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      <div ref={viewportRef} className={styles.viewport}>
        <ul data-projects-track className={styles.track} aria-label={t.projects.listLabel}>
          {projects.map((project, index) => {
            const muted = filter !== null && project.category !== filter
            const cover = project.images[0]
            return (
              <li
                key={project.id}
                data-project-card
                data-muted={muted || undefined}
                className={styles.card}
              >
                <Link
                  href={`/projects/${project.id}`}
                  className={styles.link}
                  data-cursor
                  data-cursor-label={t.projects.view}
                  onFocus={(event) => onCardFocus(index, event)}
                >
                  <RevealImage from="bottom" tilt tiltLabel={t.projects.view} className={styles.media}>
                    <Image
                      src={cover.src}
                      alt={cover.alt || project.title}
                      fill
                      sizes="(max-width: 767px) 82vw, 40vw"
                      className={styles.image}
                    />
                    <span className={styles.badge} aria-hidden="true">
                      {pad(index + 1)}
                    </span>
                  </RevealImage>

                  <div className={styles.meta}>
                    <div data-card-text className={styles.metaTop}>
                      <span className={styles.cardNo} aria-hidden="true">
                        {pad(index + 1)}
                      </span>
                      <span className={styles.year}>{project.year}</span>
                    </div>
                    <h3 data-card-text className={styles.cardTitle}>
                      {project.title}
                    </h3>
                    <p data-card-text className={styles.category}>
                      {project.category}
                    </p>
                    <ul data-card-text className={styles.tags}>
                      {cardTags(project).map((tag) => (
                        <li key={tag} className={styles.tag}>
                          {tag}
                        </li>
                      ))}
                    </ul>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>

      <div className={styles.progress} aria-hidden="true">
        <span className={styles.progressTrack}>
          <span ref={barRef} className={styles.progressBar} />
        </span>
      </div>
    </section>
  )
}
