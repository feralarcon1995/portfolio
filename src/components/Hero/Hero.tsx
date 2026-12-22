/* eslint-disable @next/next/no-img-element -- pooled trail images are swapped imperatively (src changes per spawn) */
'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { getImageProps } from 'next/image'
import Link from '@/components/LocaleLink/LocaleLink'
import MagneticButton from '@/components/motion/MagneticButton'
import GithubIcon from '@/icons/GithubIcon'
import LinkedinIcon from '@/icons/LinkedinIcon'
import XIcon from '@/icons/XIcon'
import { useFitText } from '@/hooks/useFitText'
import { useT } from '@/i18n/client'
import { EASE_OUT, MQ, scheduleRefresh } from '@/lib/motion/motion'
import { onPreloaderReveal } from '@/lib/motion/preloader-signal'
import { useGsap } from '@/lib/motion/use-gsap'
import styles from './hero.module.scss'

export type TrailItem = { src: string; id: string; title: string }

const POOL = 10
/** Idle time before the ghost pointer takes over. */
const IDLE_MS = 2000
const SPAWN_MOUSE_PX = 100
const SPAWN_TOUCH_PX = 60

const small = (src: string) => getImageProps({ src, alt: '', width: 320, height: 240, quality: 70 }).props.src

/**
 * Hero "trail of projects": moving over the hero (mouse or finger) drops project images that pop in, rest a moment
 * and fall away. Without input a ghost pointer draws a figure-8 so the hero is alive by itself. The newest image's
 * project is named in a caption link. Static collage under reduced motion.
 */
export default function Hero({ trail }: { trail: TrailItem[] }) {
  const t = useT()
  const ref = useRef<HTMLElement>(null)
  const box1 = useRef<HTMLSpanElement>(null)
  const text1 = useRef<HTMLSpanElement>(null)
  const box2 = useRef<HTMLSpanElement>(null)
  const text2 = useRef<HTMLSpanElement>(null)
  const [now, setNow] = useState(0)
  const nowRef = useRef(0)

  // Each headline line is fitted to the container width on its own.
  useFitText(box1, text1, { onFit: () => scheduleRefresh() })
  useFitText(box2, text2)

  const srcs = useMemo(() => trail.map((item) => small(item.src)), [trail])
  const collage = useMemo(() => trail.slice(0, 3), [trail])

  useGsap(ref, ({ gsap, mm, scope }) => {
    mm.add(MQ.motion, () => {
      const layer = scope.querySelector<HTMLElement>('[data-trail-layer]')
      const items = gsap.utils.toArray<HTMLElement>('[data-trail-item]', scope)
      if (!layer || items.length === 0) return

      // Intro: title lines rise from their masks, the rest fades up; the ghost trail starts afterwards.
      gsap.set('[data-hero-line]', { yPercent: 115 })
      gsap.set('[data-hero-fade]', { opacity: 0, y: 22 })
      gsap.set(items, { opacity: 0 })

      let spawnCount = 0
      let cursor = 0
      let last = { x: -9999, y: -9999 }
      let lastInput = 0
      let introDone = false
      let onScreen = true

      const spawn = (clientX: number, clientY: number) => {
        const rect = layer.getBoundingClientRect()
        const item = items[cursor++ % items.length]
        const index = spawnCount++ % trail.length
        const img = item.querySelector('img')
        if (img) img.src = srcs[index]
        item.dataset.live = ''
        if (nowRef.current !== index) {
          nowRef.current = index
          setNow(index)
        }
        const w = item.offsetWidth
        const h = item.offsetHeight
        gsap.killTweensOf(item)
        gsap.set(item, {
          x: clientX - rect.left - w / 2,
          y: clientY - rect.top - h / 2,
          scale: 0.6,
          rotation: gsap.utils.random(-6, 6),
          opacity: 0,
        })
        gsap
          .timeline({ onComplete: () => item.removeAttribute('data-live') })
          .to(item, { opacity: 1, scale: 1, duration: 0.38, ease: 'back.out(1.6)' })
          .to(item, { y: '+=40', scale: 0.9, opacity: 0, duration: 0.55, ease: 'power2.in' }, '+=0.6')
      }

      const travel = (x: number, y: number, threshold: number) => {
        if (Math.hypot(x - last.x, y - last.y) < threshold) return
        last = { x, y }
        spawn(x, y)
      }

      const onPointerMove = (event: PointerEvent) => {
        if (event.pointerType === 'touch') return
        lastInput = performance.now()
        travel(event.clientX, event.clientY, SPAWN_MOUSE_PX)
      }
      // Touch uses touchmove (passive, never preventDefault) so vertical swipes keep scrolling the page.
      const onTouchMove = (event: TouchEvent) => {
        const touch = event.touches[0]
        if (!touch) return
        lastInput = performance.now()
        travel(touch.clientX, touch.clientY, SPAWN_TOUCH_PX)
      }
      scope.addEventListener('pointermove', onPointerMove)
      scope.addEventListener('touchmove', onTouchMove, { passive: true })
      scope.addEventListener('touchstart', () => (lastInput = performance.now()), { passive: true })

      // Ghost pointer: a slow figure-8 across the hero while nobody is interacting.
      let phase = 0
      const ghost = (_time: number, delta: number) => {
        if (!introDone || !onScreen || document.hidden) return
        if (performance.now() - lastInput < IDLE_MS) return
        phase += (delta / 1000) * 0.85
        const rect = scope.getBoundingClientRect()
        const cx = rect.left + rect.width / 2
        const cy = rect.top + rect.height * 0.46
        const ax = rect.width * 0.34
        const ay = rect.height * 0.2
        const x = cx + Math.sin(phase) * ax
        const y = cy + Math.sin(phase * 2) * ay
        const touchLike = window.matchMedia('(hover: none)').matches
        travel(x, y, touchLike ? SPAWN_TOUCH_PX : SPAWN_MOUSE_PX * 0.85)
      }
      gsap.ticker.add(ghost)
      const observer = new IntersectionObserver(([entry]) => {
        onScreen = entry.isIntersecting
      })
      observer.observe(scope)

      // Warm the cache so the images never pop in late.
      const preload = window.setTimeout(() => srcs.forEach((src) => Object.assign(new Image(), { src })), 400)

      const intro = gsap
        .timeline({ paused: true, defaults: { ease: EASE_OUT }, onComplete: () => (introDone = true) })
        .to('[data-hero-line]', { yPercent: 0, duration: 1.1, stagger: 0.12 }, 0)
        .to('[data-hero-fade]', { opacity: 1, y: 0, duration: 0.8, stagger: 0.09 }, 0.2)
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
        window.clearTimeout(preload)
        observer.disconnect()
        gsap.ticker.remove(ghost)
        scope.removeEventListener('pointermove', onPointerMove)
        scope.removeEventListener('touchmove', onTouchMove)
        intro.kill()
        gsap.killTweensOf(items)
      }
    })
  })

  // Keep the caption in sync even if the hero re-renders.
  useEffect(() => {
    nowRef.current = now
  }, [now])

  const current = trail[now] ?? trail[0]
  const poolItems = Array.from({ length: POOL }, (_, i) => i)

  return (
    <section ref={ref} id="hero" data-hero data-bg="paper" className={styles.hero}>
      <div data-trail-layer className={styles.layer} aria-hidden="true">
        {poolItems.map((i) => (
          <span key={i} data-trail-item className={styles.item}>
            <img alt="" draggable={false} />
          </span>
        ))}
        <div className={styles.collage}>
          {collage.map((item, i) => (
            <img key={item.id + i} src={small(item.src)} alt="" className={`${styles.collageImg} ${styles[`c${i}`]}`} draggable={false} />
          ))}
        </div>
      </div>

      <div className={styles.inner}>
        <p data-hero-fade className={styles.greeting}>
          {t.hero.greeting}
        </p>

        <h1 className={styles.title}>
          <span className={styles.lineMask}>
            <span data-hero-line ref={box1} className={styles.lineBox}>
              <span ref={text1} className={styles.lineText}>
                {t.hero.titleLine1}
              </span>
            </span>
          </span>
          <span className={`${styles.lineMask} ${styles.accent}`}>
            <span data-hero-line ref={box2} className={styles.lineBox}>
              <span ref={text2} className={styles.lineText}>
                {t.hero.titleLine2}
              </span>
            </span>
          </span>
        </h1>

        <div data-hero-fade className={styles.bottom}>
          <div className={styles.meta}>
            <p className={styles.role}>{t.hero.role}</p>
            {current ? (
              <Link href={`/projects/${current.id}`} className={styles.now} data-cursor data-cursor-label={t.projects.view}>
                <span className={styles.nowLabel}>{t.hero.now}</span>
                <span className={styles.nowName}>{current.title}</span>
                <span aria-hidden="true">{"↗"}</span>
              </Link>
            ) : null}
          </div>
          <div className={styles.actions}>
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
      </div>
    </section>
  )
}
