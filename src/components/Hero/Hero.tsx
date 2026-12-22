/* eslint-disable @next/next/no-img-element -- pooled trail images are swapped imperatively (src changes per spawn) */
'use client'

import { useMemo, useRef } from 'react'
import { getImageProps } from 'next/image'
import Link from '@/components/LocaleLink/LocaleLink'
import MagneticButton from '@/components/motion/MagneticButton'
import GithubIcon from '@/icons/GithubIcon'
import LinkedinIcon from '@/icons/LinkedinIcon'
import XIcon from '@/icons/XIcon'
import { useBuenosAiresTime } from '@/hooks/useBuenosAiresTime'
import { useFitText } from '@/hooks/useFitText'
import { format } from '@/i18n'
import { useT } from '@/i18n/client'
import { EASE_OUT, MQ, scheduleRefresh } from '@/lib/motion/motion'
import { onPreloaderReveal } from '@/lib/motion/preloader-signal'
import { useGsap } from '@/lib/motion/use-gsap'
import styles from './hero.module.scss'

export type TrailItem = { src: string; id: string; title: string }

const POOL = 10
/** Idle time before the ghost pointer takes over. */
const IDLE_MS = 2000
const SPAWN_MOUSE_PX = 120
const SPAWN_TOUCH_PX = 80

const small = (src: string) => getImageProps({ src, alt: '', width: 320, height: 240, quality: 70 }).props.src

/**
 * Hero "trail of projects": moving over the hero (mouse or finger) drops project images that pop in, rest a moment
 * and fall away. Without input a ghost pointer draws a figure-8 so the hero is alive by itself. The newest image's
 * project is named in a caption link. Static collage under reduced motion.
 */
const CAREER_START = 2020

export default function Hero({ trail, current }: { trail: TrailItem[]; current: { title: string; company: string } | null }) {
  const t = useT()
  const ref = useRef<HTMLElement>(null)
  const box1 = useRef<HTMLSpanElement>(null)
  const text1 = useRef<HTMLSpanElement>(null)
  const box2 = useRef<HTMLSpanElement>(null)
  const text2 = useRef<HTMLSpanElement>(null)
  const time = useBuenosAiresTime()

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
      gsap.set('[data-hero-flat]', { opacity: 0 })
      gsap.set(items, { opacity: 0 })

      let spawnCount = 0
      let cursor = 0
      let z = 1
      let lastInput = 0
      let introDone = false
      let onScreen = true
      // The pointer is smoothed (lerp per frame) and images are dropped along the smoothed path, not raw events.
      const target = { x: -9999, y: -9999 }
      const smooth = { x: -9999, y: -9999 }
      let last = { x: -9999, y: -9999 }
      let threshold = SPAWN_MOUSE_PX
      let hasTarget = false

      const spawn = (clientX: number, clientY: number) => {
        const rect = layer.getBoundingClientRect()
        const item = items[cursor++ % items.length]
        const index = spawnCount++ % trail.length
        const img = item.querySelector('img')
        const reveal = () => {
          const w = item.offsetWidth
          const h = item.offsetHeight
          gsap.killTweensOf(item)
          item.dataset.live = ''
          gsap.set(item, {
            x: clientX - rect.left - w / 2,
            y: clientY - rect.top - h / 2,
            scale: 0.85,
            rotation: gsap.utils.random(-7, 7),
            opacity: 0,
            zIndex: ++z,
          })
          gsap
            .timeline({ onComplete: () => item.removeAttribute('data-live') })
            // in: fast start that settles (scale up, rotation relaxing toward level)
            .to(item, { opacity: 1, scale: 1, rotation: gsap.utils.random(-2, 2), duration: 0.7, ease: 'power3.out' })
            // out: a long gentle fade with a small drift instead of a fall
            .to(
              item,
              { opacity: 0, x: `+=${gsap.utils.random(-14, 14)}`, y: '-=18', scale: 1.03, duration: 1.1, ease: 'power2.inOut' },
              '+=0.5',
            )
        }
        if (img) {
          img.src = srcs[index]
          // Decode first so the image never pops in half-painted.
          if (typeof img.decode === 'function') img.decode().then(reveal, reveal)
          else reveal()
        } else reveal()
      }

      const aim = (x: number, y: number, touch: boolean) => {
        threshold = touch ? SPAWN_TOUCH_PX : SPAWN_MOUSE_PX
        target.x = x
        target.y = y
        if (!hasTarget) {
          smooth.x = x
          smooth.y = y
          last = { x, y }
          hasTarget = true
        }
      }

      const onPointerMove = (event: PointerEvent) => {
        if (event.pointerType === 'touch') return
        lastInput = performance.now()
        aim(event.clientX, event.clientY, false)
      }
      // Touch uses touchmove (passive, never preventDefault) so vertical swipes keep scrolling the page.
      const onTouchMove = (event: TouchEvent) => {
        const touch = event.touches[0]
        if (!touch) return
        lastInput = performance.now()
        aim(touch.clientX, touch.clientY, true)
      }
      const onTouchStart = () => {
        lastInput = performance.now()
      }
      scope.addEventListener('pointermove', onPointerMove)
      scope.addEventListener('touchmove', onTouchMove, { passive: true })
      scope.addEventListener('touchstart', onTouchStart, { passive: true })

      // Ghost pointer: a slow, smooth figure-8 across the hero while nobody is interacting.
      let phase = 0
      const tick = (_time: number, delta: number) => {
        const idle = performance.now() - lastInput >= IDLE_MS
        if (introDone && onScreen && !document.hidden && idle) {
          phase += (delta / 1000) * 0.55
          const rect = scope.getBoundingClientRect()
          aim(
            rect.left + rect.width / 2 + Math.sin(phase) * rect.width * 0.34,
            rect.top + rect.height * 0.46 + Math.sin(phase * 2) * rect.height * 0.2,
            window.matchMedia('(hover: none)').matches,
          )
        }
        if (!hasTarget) return
        // Frame-rate independent lerp (~0.12 per 60fps frame).
        const k = 1 - Math.pow(1 - 0.12, (delta * 60) / 1000)
        smooth.x += (target.x - smooth.x) * k
        smooth.y += (target.y - smooth.y) * k
        if (Math.hypot(smooth.x - last.x, smooth.y - last.y) >= threshold) {
          last = { x: smooth.x, y: smooth.y }
          spawn(smooth.x, smooth.y)
        }
      }
      gsap.ticker.add(tick)
      const observer = new IntersectionObserver(([entry]) => {
        onScreen = entry.isIntersecting
      })
      observer.observe(scope)

      // Warm the cache so the images never pop in late.
      const preload = window.setTimeout(() => srcs.forEach((src) => Object.assign(new Image(), { src })), 400)

      const intro = gsap
        .timeline({ paused: true, defaults: { ease: EASE_OUT }, onComplete: () => (introDone = true) })
        .to('[data-hero-line]', { yPercent: 0, duration: 1.1, stagger: 0.12 }, 0)
        .to('[data-hero-flat]', { opacity: 1, duration: 0.6 }, 0.2)
        .to('[data-hero-fade]', { opacity: 1, y: 0, duration: 0.8, stagger: 0.09 }, 0.3)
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
        gsap.ticker.remove(tick)
        scope.removeEventListener('pointermove', onPointerMove)
        scope.removeEventListener('touchmove', onTouchMove)
        scope.removeEventListener('touchstart', onTouchStart)
        intro.kill()
        gsap.killTweensOf(items)
      }
    })
  })

  const greetingParts = t.hero.greeting.split('Ferpy')
  const years = new Date().getFullYear() - CAREER_START
  const stack = (t.about.coreStack[0] ?? '').split(',').map((item) => item.trim()).join(' · ')
  const facts = [
    { key: 'since', label: format(t.hero.since, { year: CAREER_START }), value: format(t.hero.years, { n: years }) },
    { key: 'base', label: t.hero.baseLabel, value: t.hero.base },
    { key: 'stack', label: t.hero.stackLabel, value: stack },
    { key: 'time', label: t.hero.localTime, value: time || '--:--' },
  ]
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
        <p data-hero-flat className={styles.greeting}>
          {greetingParts[0]}
          <span data-hero-ferpy className={styles.ferpy}>
            Ferpy
          </span>
          {greetingParts[1]}
        </p>

        <div className={styles.lead}>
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


          {current ? (
            <p data-hero-fade className={styles.intro}>
              {format(t.hero.intro, { title: current.title, company: current.company })}
            </p>
          ) : null}

          <dl data-hero-fade className={styles.facts}>
            {facts.map((fact) => (
              <div key={fact.key} className={styles.fact}>
                <dt>{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div data-hero-fade className={styles.bottom}>
          <div className={styles.meta}>
            <p className={styles.role}>{t.hero.role}</p>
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
