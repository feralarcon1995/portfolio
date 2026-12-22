'use client'

import { useRef } from 'react'
import Image from 'next/image'
import Link from '@/components/LocaleLink/LocaleLink'
import MagneticButton from '@/components/motion/MagneticButton'
import type { Project } from '@/data/projectsData'
import GithubIcon from '@/icons/GithubIcon'
import LinkedinIcon from '@/icons/LinkedinIcon'
import XIcon from '@/icons/XIcon'
import { useT } from '@/i18n/client'
import { EASE_OUT, MQ } from '@/lib/motion/motion'
import { onPreloaderReveal } from '@/lib/motion/preloader-signal'
import { useGsap } from '@/lib/motion/use-gsap'
import styles from './hero.module.scss'

/** Reading speed of the strip in px/s. */
const STRIP_SPEED = 38

/**
 * Hook hero: who is talking, the headline, proof (a slow loop of real projects) and one clear next step.
 * The strip is a native horizontally scrollable row (swipeable, static under reduced motion); with motion it is
 * driven by a ticker over scrollLeft, seamless thanks to a clone of the list, and pauses on hover / focus / touch.
 */
export default function Hero({ projects }: { projects: Project[] }) {
  const t = useT()
  const ref = useRef<HTMLElement>(null)

  useGsap(ref, ({ gsap, mm, scope }) => {
    // Reveal gated on the preloader panel leaving: title lines rise, the rest fades up.
    mm.add(MQ.motion, () => {
      gsap.set('[data-hero-line]', { yPercent: 115 })
      gsap.set('[data-hero-fade]', { opacity: 0, y: 22 })
      gsap.set('[data-hero-strip]', { opacity: 0, y: 40 })

      const intro = gsap
        .timeline({ paused: true, defaults: { ease: EASE_OUT } })
        .to('[data-hero-line]', { yPercent: 0, duration: 1.1, stagger: 0.1 }, 0)
        .to('[data-hero-fade]', { opacity: 1, y: 0, duration: 0.8, stagger: 0.08 }, 0.2)
        .to('[data-hero-strip]', { opacity: 1, y: 0, duration: 1 }, 0.35)

      const play = () => {
        if (intro.isActive() || intro.progress() > 0) return
        intro.play(0)
      }
      const failsafe = window.setTimeout(play, 3200)
      const unsubscribe = onPreloaderReveal(() => {
        window.clearTimeout(failsafe)
        play()
      })

      return () => {
        unsubscribe()
        window.clearTimeout(failsafe)
        intro.kill()
      }
    })

    // Slow seamless loop of the project strip.
    mm.add(MQ.motion, () => {
      const viewport = scope.querySelector<HTMLElement>('[data-hero-viewport]')
      const track = scope.querySelector<HTMLElement>('[data-hero-track]')
      if (!viewport || !track) return
      scope.setAttribute('data-strip-live', '')

      let pos = viewport.scrollLeft
      let paused = false
      let resume = 0
      const half = () => track.scrollWidth / 2

      const tick = (_time: number, delta: number) => {
        if (paused) return
        pos += (STRIP_SPEED * delta) / 1000
        const loop = half()
        if (loop > 0 && pos >= loop) pos -= loop
        viewport.scrollLeft = pos
      }
      const hold = () => {
        window.clearTimeout(resume)
        paused = true
      }
      const release = (delay = 0) => {
        window.clearTimeout(resume)
        resume = window.setTimeout(() => {
          pos = viewport.scrollLeft
          paused = false
        }, delay)
      }
      const onEnter = () => hold()
      const onLeave = () => release(0)
      const onTouchStart = () => hold()
      const onTouchEnd = () => release(1800)
      // A manual swipe / scroll is wrapped back into the first half so the loop stays seamless.
      const onScroll = () => {
        if (!paused) return
        const loop = half()
        if (loop > 0 && viewport.scrollLeft >= loop) viewport.scrollLeft -= loop
      }

      viewport.addEventListener('pointerenter', onEnter)
      viewport.addEventListener('pointerleave', onLeave)
      viewport.addEventListener('focusin', onEnter)
      viewport.addEventListener('focusout', onLeave)
      viewport.addEventListener('touchstart', onTouchStart, { passive: true })
      viewport.addEventListener('touchend', onTouchEnd, { passive: true })
      viewport.addEventListener('scroll', onScroll, { passive: true })
      gsap.ticker.add(tick)

      return () => {
        gsap.ticker.remove(tick)
        window.clearTimeout(resume)
        viewport.removeEventListener('pointerenter', onEnter)
        viewport.removeEventListener('pointerleave', onLeave)
        viewport.removeEventListener('focusin', onEnter)
        viewport.removeEventListener('focusout', onLeave)
        viewport.removeEventListener('touchstart', onTouchStart)
        viewport.removeEventListener('touchend', onTouchEnd)
        viewport.removeEventListener('scroll', onScroll)
        scope.removeAttribute('data-strip-live')
      }
    })
  })

  const card = (project: Project, clone: boolean) => (
    <li key={`${clone ? 'c' : 'a'}-${project.id}`} className={styles.item} aria-hidden={clone || undefined}>
      <Link
        href={`/projects/${project.id}`}
        className={styles.card}
        tabIndex={clone ? -1 : undefined}
        data-cursor
        data-cursor-label={t.projects.view}
        data-hero-card={clone ? undefined : ''}
      >
        <span className={styles.media}>
          <Image
            src={project.heroImage || project.images[0]?.src}
            alt=""
            fill
            sizes="(max-width: 767px) 72vw, 30vw"
            className={styles.image}
            draggable={false}
          />
        </span>
        <span className={styles.caption}>
          <span className={styles.captionTitle}>{project.title}</span>
          <span className={styles.captionYear}>{project.year}</span>
        </span>
      </Link>
    </li>
  )

  return (
    <section ref={ref} id="hero" data-hero data-bg="paper" className={styles.hero}>
      <div className={styles.inner}>
        <div data-hero-fade className={styles.topRow}>
          <p className={styles.greeting}>{t.hero.greeting}</p>
          <p className={styles.available}>
            <span className={styles.dot} aria-hidden="true" />
            {t.hero.available}
          </p>
        </div>

        <h1 className={styles.title}>
          <span className={styles.line}>
            <span data-hero-line className={styles.lineInner}>
              {t.hero.titleLine1}
            </span>
          </span>
          <span className={`${styles.line} ${styles.accent}`}>
            <span data-hero-line className={styles.lineInner}>
              {t.hero.titleLine2}
            </span>
          </span>
        </h1>
      </div>

      <div data-hero-strip className={styles.strip}>
        <div data-hero-viewport className={styles.viewport} role="region" aria-label={t.hero.stripLabel}>
          <ul data-hero-track className={styles.track}>
            {projects.map((project) => card(project, false))}
            {projects.map((project) => card(project, true))}
          </ul>
        </div>
      </div>

      <div className={styles.inner}>
        <div data-hero-fade className={styles.closeRow}>
          <MagneticButton href="#contact" tone="red">
            {t.hero.cta}
          </MagneticButton>
          <div className={styles.socialRow}>
            <Link href="https://www.linkedin.com/in/feralarcon1995/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
              <LinkedinIcon />
            </Link>
            <Link href="https://github.com/feralarcon1995" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
              <GithubIcon />
            </Link>
            <Link href="https://x.com/medicenferpy" target="_blank" rel="noopener noreferrer" aria-label="X">
              <XIcon />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
