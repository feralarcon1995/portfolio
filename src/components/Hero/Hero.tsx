/* eslint-disable @next/next/no-img-element -- pooled trail images are swapped imperatively (src changes per spawn) */
'use client'

import { useMemo, useRef } from 'react'
import { getImageProps } from 'next/image'
import Link from '@/components/LocaleLink/LocaleLink'
import MagneticButton from '@/components/motion/MagneticButton'
import Shape from '@/components/motion/Shape'
import GithubIcon from '@/icons/GithubIcon'
import LinkedinIcon from '@/icons/LinkedinIcon'
import XIcon from '@/icons/XIcon'
import { useBuenosAiresTime } from '@/hooks/useBuenosAiresTime'
import { useFitText } from '@/hooks/useFitText'
import { format } from '@/i18n'
import { useT } from '@/i18n/client'
import { EASE_OUT, MQ, scheduleRefresh, type GsapApi } from '@/lib/motion/motion'
import { onPreloaderReveal } from '@/lib/motion/preloader-signal'
import { useGsap } from '@/lib/motion/use-gsap'
import styles from './hero.module.scss'

export type TrailItem = { src: string; id: string; title: string }

type Gsap = GsapApi['gsap']
/** A hero background effect: wired immediately, started by the intro, torn down on cleanup. */
type HeroEffect = { start: () => void; stop: () => void }

const POOL = 10
/** Idle time before the ghost pointer takes over. */
const IDLE_MS = 2000
const SPAWN_MOUSE_PX = 120
const SPAWN_TOUCH_PX = 80
/** Disc (phones): scroll distance, as a fraction of the viewport height, for the flight into the navbar dot. */
const DISC_FLIGHT = 0.6
/** Disc: max tilt offset (px) of the disc; the shape layers multiply it by their data-depth. */
const TILT_PX = 22

const small = (src: string) => getImageProps({ src, alt: '', width: 320, height: 240, quality: 70 }).props.src

/**
 * Trail of projects (tablet/desktop): moving over the hero (mouse or finger) drops project images that pop in, rest a
 * moment and fall away. Without input a ghost pointer draws a figure-8 so the hero is alive by itself.
 */
function wireTrail(gsap: Gsap, scope: HTMLElement, srcs: string[]): HeroEffect | null {
  const layer = scope.querySelector<HTMLElement>('[data-trail-layer]')
  const items = gsap.utils.toArray<HTMLElement>('[data-trail-item]', scope)
  if (!layer || items.length === 0 || srcs.length === 0) return null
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
    const index = spawnCount++ % srcs.length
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

  return {
    start: () => {
      introDone = true
    },
    stop: () => {
      window.clearTimeout(preload)
      observer.disconnect()
      gsap.ticker.remove(tick)
      scope.removeEventListener('pointermove', onPointerMove)
      scope.removeEventListener('touchmove', onTouchMove)
      scope.removeEventListener('touchstart', onTouchStart)
      gsap.killTweensOf(items)
    },
  }
}

type OrientationPermission = { requestPermission?: () => Promise<'granted' | 'denied'> }

/**
 * Brand disc (phones): the logo's red dot fills the first screen behind the headline. The headline, greeting and
 * intro are painted two-tone through `background-clip: text` with a radial gradient that tracks the disc, so the
 * letters switch colour exactly at its edge (brand tokens, no blend modes). Scrolling shrinks the disc and flies it
 * into the navbar dot. The disc and the brand shapes tilt with the phone (gyroscope; iOS asks once via a tap),
 * fall back to following the finger, and sway gently on their own.
 */
function wireDisc(gsap: Gsap, scope: HTMLElement): HeroEffect | null {
  const disc = scope.querySelector<HTMLElement>('[data-hero-disc]')
  const title = scope.querySelector<HTMLElement>('[data-hero-title]')
  if (!disc || !title) return null
  const knocks = gsap.utils.toArray<HTMLElement>('[data-hero-knock]', scope)
  const layers = gsap.utils.toArray<HTMLElement>('[data-hero-layer]', scope)
  const tiltButton = scope.querySelector<HTMLButtonElement>('[data-hero-tilt]')
  const clamp = gsap.utils.clamp
  const ease = gsap.parseEase('power2.inOut')

  scope.setAttribute('data-disc', '')
  const grow = { value: 0 }
  const tilt = { x: 0, y: 0 }
  const tiltTarget = { x: 0, y: 0 }
  let hasGyro = false
  let lastTouch = -Infinity
  let clock = 0
  let onScreen = true

  const onOrientation = (event: DeviceOrientationEvent) => {
    if (event.gamma == null || event.beta == null) return
    hasGyro = true
    tiltTarget.x = clamp(-1, 1, event.gamma / 30)
    tiltTarget.y = clamp(-1, 1, (event.beta - 45) / 30)
  }
  window.addEventListener('deviceorientation', onOrientation)

  // iOS: motion access needs a user gesture. Offer it once; everyone else gets the gyroscope (or the fallbacks) silently.
  const Orientation = (typeof DeviceOrientationEvent === 'undefined' ? undefined : DeviceOrientationEvent) as
    | OrientationPermission
    | undefined
  const askPermission = async () => {
    try {
      const result = await Orientation?.requestPermission?.()
      if (tiltButton && result) tiltButton.hidden = true
    } catch {
      if (tiltButton) tiltButton.hidden = true
    }
  }
  // Only offer the prompt where it is needed: the browser gates motion behind a permission AND no orientation
  // event has arrived on its own (Chromium exposes requestPermission too, but delivers events without asking).
  let promptTimer = 0
  if (tiltButton && typeof Orientation?.requestPermission === 'function') {
    tiltButton.addEventListener('click', askPermission)
    promptTimer = window.setTimeout(() => {
      if (!hasGyro) tiltButton.hidden = false
    }, 1200)
  }

  const onTouch = (event: TouchEvent) => {
    const touch = event.touches[0]
    if (!touch) return
    lastTouch = performance.now()
    tiltTarget.x = clamp(-1, 1, (touch.clientX / window.innerWidth) * 2 - 1)
    tiltTarget.y = clamp(-1, 1, (touch.clientY / window.innerHeight) * 2 - 1)
  }
  scope.addEventListener('touchstart', onTouch, { passive: true })
  scope.addEventListener('touchmove', onTouch, { passive: true })

  const observer = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting
  })
  observer.observe(scope)

  const tick = (_time: number, delta: number) => {
    if (!onScreen || document.hidden) return
    clock += delta / 1000
    // Idle sway when there is no gyroscope and no recent touch.
    if (!hasGyro && performance.now() - lastTouch > 1500) {
      tiltTarget.x = Math.sin(clock * 0.6) * 0.5
      tiltTarget.y = Math.cos(clock * 0.45) * 0.4
    }
    const k = 1 - Math.pow(1 - 0.08, (delta * 60) / 1000)
    tilt.x += (tiltTarget.x - tilt.x) * k
    tilt.y += (tiltTarget.y - tilt.y) * k

    const vw = window.innerWidth
    const vh = window.innerHeight
    const progress = ease(clamp(0, 1, window.scrollY / (vh * DISC_FLIGHT)))
    const free = 1 - progress
    const titleRect = title.getBoundingClientRect()
    const dot = document.querySelector('[data-nav-bar] a [data-shape="circle"]')?.getBoundingClientRect()

    // Start: big, off-centre to the right so its edge cuts through the first letters. End: the navbar dot.
    const startX = vw * 0.72
    // Lifted a little so the intro paragraph under the headline stays (mostly) outside the disc.
    const startR = Math.max(vw * 0.5, vh * 0.21) * grow.value
    const startY = titleRect.top + titleRect.height / 2 - startR * 0.2
    const endX = dot ? dot.left + dot.width / 2 : 24
    const endY = dot ? dot.top + dot.height / 2 : 34
    // The circle in the Shape viewBox has r = 10 of 24.
    const endR = dot ? (dot.width * 10) / 24 : 6

    const cx = startX + (endX - startX) * progress + tilt.x * TILT_PX * free
    const cy = startY + (endY - startY) * progress + tilt.y * TILT_PX * free
    const r = Math.max(0, startR + (endR - startR) * progress)

    // The disc layer is absolute in the hero: convert viewport coordinates to its own box, so it stays exact even
    // while the hero is pinned (a pinned/transformed ancestor would break a position: fixed layer).
    const box = disc.getBoundingClientRect()
    disc.style.clipPath = `circle(${r.toFixed(1)}px at ${(cx - box.left).toFixed(1)}px ${(cy - box.top).toFixed(1)}px)`
    // Landed: the navbar dot takes over (the disc would otherwise linger under a hidden header).
    disc.style.opacity = progress >= 0.99 ? '0' : '1'

    for (const el of knocks) {
      const rect = el.getBoundingClientRect()
      el.style.setProperty('--cx', `${(cx - rect.left).toFixed(1)}px`)
      el.style.setProperty('--cy', `${(cy - rect.top).toFixed(1)}px`)
      el.style.setProperty('--r', `${r.toFixed(1)}px`)
    }
    for (const layer of layers) {
      const depth = Number(layer.dataset.depth || 1)
      gsap.set(layer, { x: tilt.x * TILT_PX * depth, y: tilt.y * TILT_PX * depth, opacity: free })
    }
  }
  gsap.ticker.add(tick)

  return {
    start: () => {
      gsap.to(grow, { value: 1, duration: 1.4, ease: 'expo.out' })
      gsap.fromTo(layers, { scale: 0 }, { scale: 1, duration: 1, stagger: 0.08, delay: 0.3, ease: 'back.out(1.6)' })
    },
    stop: () => {
      gsap.ticker.remove(tick)
      window.clearTimeout(promptTimer)
      observer.disconnect()
      window.removeEventListener('deviceorientation', onOrientation)
      tiltButton?.removeEventListener('click', askPermission)
      scope.removeEventListener('touchstart', onTouch)
      scope.removeEventListener('touchmove', onTouch)
      scope.removeAttribute('data-disc')
      gsap.killTweensOf([grow, ...layers])
      gsap.set(layers, { clearProps: 'all' })
      disc.style.removeProperty('clip-path')
      disc.style.removeProperty('opacity')
      knocks.forEach((el) => ['--cx', '--cy', '--r'].forEach((name) => el.style.removeProperty(name)))
      if (tiltButton) tiltButton.hidden = true
    },
  }
}

const CAREER_START = 2020

/** Hero: two-line fitted headline over a project trail (tablet/desktop) or the brand disc (phones). */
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
    mm.add({ desktop: MQ.desktop, mobile: MQ.mobile }, (context) => {
      const { desktop } = context.conditions as { desktop: boolean; mobile: boolean }

      // Intro: title lines rise from their masks, the rest fades up; the background effect starts with or after it.
      gsap.set('[data-hero-line]', { yPercent: 115 })
      gsap.set('[data-hero-fade]', { opacity: 0, y: 22 })
      gsap.set('[data-hero-flat]', { opacity: 0 })

      const effect = desktop ? wireTrail(gsap, scope, srcs) : wireDisc(gsap, scope)

      const intro = gsap
        .timeline({ paused: true, defaults: { ease: EASE_OUT } })
        .to('[data-hero-line]', { yPercent: 0, duration: 1.1, stagger: 0.12 }, 0)
        .to('[data-hero-flat]', { opacity: 1, duration: 0.6 }, 0.2)
        .to('[data-hero-fade]', { opacity: 1, y: 0, duration: 0.8, stagger: 0.09 }, 0.3)
      // The disc grows with the headline; the trail waits until the intro is over.
      if (desktop) intro.eventCallback('onComplete', () => effect?.start())
      else intro.call(() => effect?.start(), [], 0)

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
        effect?.stop()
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

      {/* Phones only: the brand disc (clip-path circle on a fixed red layer) and tilting brand shapes. */}
      <div data-hero-disc className={styles.disc} aria-hidden="true" />
      <div className={styles.shapes} aria-hidden="true">
        <span data-hero-layer data-depth="1.6" className={`${styles.shape} ${styles.shapePlus}`}>
          <Shape kind="plus" size="100%" />
        </span>
        <span data-hero-layer data-depth="2.2" className={`${styles.shape} ${styles.shapeHalf}`}>
          <Shape kind="half-circle" size="100%" />
        </span>
        <span data-hero-layer data-depth="1.2" className={`${styles.shape} ${styles.shapeRing}`}>
          <Shape kind="ring" size="100%" />
        </span>
      </div>

      <div className={styles.inner}>
        <p data-hero-flat data-hero-knock className={`${styles.greeting} ${styles.knock}`}>
          {greetingParts[0]}
          <span data-hero-ferpy className={styles.ferpy}>
            Ferpy
          </span>
          {greetingParts[1]}
        </p>

        <div className={styles.lead}>
          <h1 data-hero-title className={styles.title}>
            <span className={styles.lineMask}>
              <span data-hero-line ref={box1} className={styles.lineBox}>
                <span ref={text1} data-hero-knock className={`${styles.lineText} ${styles.knock}`}>
                  {t.hero.titleLine1}
                </span>
              </span>
            </span>
            <span className={`${styles.lineMask} ${styles.accent}`}>
              <span data-hero-line ref={box2} className={styles.lineBox}>
                <span ref={text2} data-hero-knock className={`${styles.lineText} ${styles.knock} ${styles.knockAccent}`}>
                  {t.hero.titleLine2}
                </span>
              </span>
            </span>
          </h1>

          <button type="button" data-hero-tilt hidden className={styles.tilt}>
            {t.hero.tiltPrompt}
          </button>

          {current ? (
            <p data-hero-fade data-hero-knock className={`${styles.intro} ${styles.knock} ${styles.knockSoft}`}>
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
