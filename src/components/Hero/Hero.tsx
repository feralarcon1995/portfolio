'use client'

import { useEffect, useId, useRef } from 'react'
import { ArrowDown } from 'lucide-react'
import Link from '@/components/LocaleLink/LocaleLink'
import MagneticButton from '@/components/motion/MagneticButton'
import Shape, { type ShapeKind } from '@/components/motion/Shape'
import LinkedinIcon from '@/icons/LinkedinIcon'
import XIcon from '@/icons/XIcon'
import GithubIcon from '@/icons/GithubIcon'
import { useT } from '@/i18n/client'
import { EASE_IN_OUT, EASE_OUT, MQ, getLenis, scheduleRefresh } from '@/lib/motion/motion'
import { onPreloaderReveal } from '@/lib/motion/preloader-signal'
import { FINE_POINTER } from '@/lib/motion/pointer-fx'
import { useGsap } from '@/lib/motion/use-gsap'
import styles from './hero.module.scss'

type HeroShape = { kind: ShapeKind; className: string; depth: number; spin: number; moment?: boolean }

const SHAPES: HeroShape[] = [
  { kind: 'circle', className: styles.shapeCircle, depth: 0.5, spin: 0, moment: true },
  { kind: 'plus', className: styles.shapePlus, depth: 0.3, spin: 90 },
  { kind: 'half-circle', className: styles.shapeHalf, depth: 0.9, spin: -25 },
  { kind: 'ring', className: styles.shapeRing, depth: 1.2, spin: 45 },
]

/** Distance from the top of `root` to the vertical center of `el`, ignoring transforms. */
function centerWithin(el: HTMLElement, root: HTMLElement): number {
  let y = el.offsetHeight / 2
  let node: HTMLElement | null = el
  while (node && node !== root) {
    y += node.offsetTop
    node = node.offsetParent as HTMLElement | null
  }
  return y
}

export default function Hero() {
  const t = useT()
  const ref = useRef<HTMLElement>(null)
  const badgePathId = `badge-${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const wmBoxRef = useRef<HTMLDivElement>(null)
  const wmTextRef = useRef<HTMLSpanElement>(null)

  // Fit the MEDICENFERPY wordmark exactly to its container width (Monument Extended is very wide,
  // so a fixed vw size overflows on some viewports). Re-fits on resize and once fonts are loaded.
  useEffect(() => {
    const box = wmBoxRef.current
    const text = wmTextRef.current
    if (!box || !text) return

    const BASE = 100
    const fit = () => {
      text.style.fontSize = `${BASE}px`
      const natural = text.scrollWidth
      const available = box.clientWidth
      if (!natural || !available) return
      text.style.fontSize = `${(BASE * available) / natural}px`
      scheduleRefresh()
    }

    fit()
    document.fonts?.ready.then(fit).catch(() => {})
    const ro = new ResizeObserver(fit)
    ro.observe(box)
    return () => ro.disconnect()
  }, [])

  const goContact = () => {
    const el = document.getElementById('contact')
    if (!el) return
    const lenis = getLenis()
    if (lenis) lenis.scrollTo(el, { offset: 0 })
    else el.scrollIntoView({ behavior: window.innerWidth < 768 ? 'auto' : 'smooth' })
  }

  useGsap(ref, ({ gsap, mm, scope }) => {
    // Intro: masked title lines, fades, wordmark rise, shapes pop. Gated on the preloader window opening.
    mm.add(MQ.motion, () => {
      gsap.set('[data-hero-line]', { yPercent: 115 })
      gsap.set('[data-hero-fade]', { opacity: 0, y: 18 })
      gsap.set('[data-hero-rule]', { scaleX: 0, transformOrigin: 'left center' })
      gsap.set('[data-hero-wm]', { yPercent: 115 })
      gsap.set('[data-hero-shape-in]', { scale: 0, rotation: -90 })
      gsap.set('[data-hero-badge]', { scale: 0.6, opacity: 0 })
      // Hero moment: the big red disc opens from a zero-radius clip and settles from 1.12 -> 1.
      gsap.set('[data-hero-moment]', { clipPath: 'circle(0% at 50% 50%)', scale: 1.12 })

      // t=0 is the moment the preloader window starts opening, so everything overlaps it.
      const intro = gsap
        .timeline({ paused: true, defaults: { ease: EASE_OUT } })
        .to('[data-hero-rule]', { scaleX: 1, duration: 1.1, stagger: 0.1 }, 0)
        .to('[data-hero-line]', { yPercent: 0, duration: 1, stagger: 0.09 }, 0.05)
        .to('[data-hero-moment]', { clipPath: 'circle(50% at 50% 50%)', scale: 1, duration: 1.3, ease: EASE_IN_OUT }, 0.1)
        .to('[data-hero-wm]', { yPercent: 0, duration: 1.2 }, 0.3)
        .to('[data-hero-fade]', { opacity: 1, y: 0, duration: 0.8, stagger: 0.08 }, 0.4)
        .to('[data-hero-shape-in]', { scale: 1, rotation: 0, duration: 1, stagger: 0.08, ease: 'back.out(1.6)' }, 0.5)
        .to('[data-hero-badge]', { scale: 1, opacity: 1, duration: 0.9, ease: 'back.out(1.4)' }, 0.7)

      let settleTimer = 0
      const play = () => {
        if (intro.isActive() || intro.progress() > 0) return
        intro.play(0)
        settleTimer = window.setTimeout(() => intro.progress(1), 2500)
      }
      const mountFailsafe = window.setTimeout(play, 3200)
      const unsubscribe = onPreloaderReveal(play)

      return () => {
        unsubscribe()
        window.clearTimeout(mountFailsafe)
        window.clearTimeout(settleTimer)
        intro.kill()
      }
    })

    // Subtle pointer parallax on the decorative shapes (fine pointers only).
    mm.add(FINE_POINTER, () => {
      const movers = gsap.utils.toArray<HTMLElement>('[data-hero-shape-ptr]').map((el) => ({
        depth: Number(el.dataset.depth ?? 1),
        x: gsap.quickTo(el, 'x', { duration: 0.9, ease: 'power3' }),
        y: gsap.quickTo(el, 'y', { duration: 0.9, ease: 'power3' }),
      }))
      const onMove = (event: PointerEvent) => {
        const nx = event.clientX / window.innerWidth - 0.5
        const ny = event.clientY / window.innerHeight - 0.5
        movers.forEach((m) => {
          m.x(nx * m.depth * -48)
          m.y(ny * m.depth * -48)
        })
      }
      const onLeave = () =>
        movers.forEach((m) => {
          m.x(0)
          m.y(0)
        })
      scope.addEventListener('pointermove', onMove)
      scope.addEventListener('pointerleave', onLeave)
      return () => {
        scope.removeEventListener('pointermove', onMove)
        scope.removeEventListener('pointerleave', onLeave)
        gsap.set('[data-hero-shape-ptr]', { clearProps: 'x,y' })
      }
    })

    // Desktop: pinned scrub. Title clips away while the MEDICENFERPY wordmark scales to the center.
    mm.add(MQ.desktop, () => {
      const wordmark = scope.querySelector<HTMLElement>('[data-hero-wordmark]')
      const shapes = gsap.utils.toArray<HTMLElement>('[data-hero-shape]')

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: scope,
          start: 'top top',
          end: '+=125%',
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      })

      tl.fromTo(
        '[data-hero-title]',
        { yPercent: 0, clipPath: 'inset(-30% -5% -30% -5%)' },
        { yPercent: -45, clipPath: 'inset(-30% -5% 130% -5%)', duration: 0.35, ease: 'power2.in' },
        0.02,
      )
        .to('[data-hero-out]', { opacity: 0, y: -40, duration: 0.25, stagger: 0.03 }, 0)
        .to('[data-hero-badge-out]', { opacity: 0, scale: 0.7, duration: 0.25 }, 0)

      if (wordmark) {
        tl.to(
          wordmark,
          { y: () => scope.clientHeight / 2 - centerWithin(wordmark, scope), duration: 0.9, ease: 'power2.inOut' },
          0.1,
        )
      }

      shapes.forEach((el) => {
        const depth = Number(el.dataset.depth ?? 1)
        const spin = Number(el.dataset.spin ?? 0)
        tl.to(el, { y: -depth * 220, rotation: spin, duration: 1 }, 0)
      })

      tl.to({}, { duration: 0.15 })

      return () => {
        tl.scrollTrigger?.kill()
        tl.kill()
      }
    })

    // Mobile: no pin, shapes drift slowly while the hero scrolls away.
    mm.add(MQ.mobile, () => {
      const tweens = gsap.utils.toArray<HTMLElement>('[data-hero-shape]').map((el) =>
        gsap.to(el, {
          y: -Number(el.dataset.depth ?? 1) * 90,
          ease: 'none',
          scrollTrigger: { trigger: scope, start: 'top top', end: 'bottom top', scrub: true },
        }),
      )
      return () => tweens.forEach((tween) => tween.scrollTrigger?.kill() ?? tween.kill())
    })
  })

  return (
    <section ref={ref} data-hero data-bg="paper" className={styles.hero}>
      <div className={styles.shapes} aria-hidden="true">
        {SHAPES.map((shape) => (
          <span
            key={shape.kind}
            data-hero-shape
            data-depth={shape.depth}
            data-spin={shape.spin}
            className={`${styles.shape} ${shape.className}`}
          >
            <span data-hero-shape-ptr data-depth={shape.depth} className={styles.shapeLayer}>
              <span
                {...(shape.moment ? { 'data-hero-moment': '' } : { 'data-hero-shape-in': '' })}
                className={styles.shapeLayer}
              >
                <Shape kind={shape.kind} size="100%" />
              </span>
            </span>
          </span>
        ))}
      </div>

      <div className={styles.inner}>
        <div className={styles.topRow}>
          <span data-hero-fade className={styles.index}>
            <span data-hero-out>{t.hero.label}</span>
          </span>
          <span data-hero-rule className={styles.rule} aria-hidden="true" />
        </div>

        <div className={styles.main}>
          <h1 data-hero-title className={styles.title}>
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

          <div data-hero-badge-out className={styles.badgeOut}>
            <button
              type="button"
              data-hero-badge
              className={styles.badge}
              onClick={goContact}
              aria-label={t.hero.goContact}
              data-cursor
            >
              <svg viewBox="0 0 100 100" className={styles.badgeSvg} aria-hidden="true" focusable="false">
                <defs>
                  <path id={badgePathId} d="M50,50 m-40,0 a40,40 0 1,1 80,0 a40,40 0 1,1 -80,0" />
                </defs>
                <text className={styles.badgeText}>
                  <textPath href={`#${badgePathId}`} startOffset="0%">
                    {t.hero.badge}
                  </textPath>
                </text>
              </svg>
              <span className={styles.badgeCenter} aria-hidden="true">
                <ArrowDown size={26} />
              </span>
            </button>
          </div>
        </div>

        <div className={styles.infoRow}>
          <p data-hero-fade className={styles.subtitle}>
            <span data-hero-out>{t.hero.subtitle}</span>
          </p>
          <div data-hero-fade className={styles.side}>
            <p data-hero-out className={styles.note}>
              {t.hero.note}
            </p>
            <div data-hero-out className={styles.actions}>
              <MagneticButton href="#contact" tone="red">
                {t.nav.startProject}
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

        <div className={styles.bottom}>
          <div data-hero-fade className={styles.scrollHint}>
            <span data-hero-out className={styles.scrollHintInner}>
              <span>{t.hero.scroll}</span>
              <ArrowDown size={16} aria-hidden="true" className={styles.scrollArrow} />
            </span>
          </div>
          <div data-hero-wordmark className={styles.wordmark} aria-hidden="true">
            <div ref={wmBoxRef} className={styles.wmMask}>
              <span ref={wmTextRef} data-hero-wm className={styles.wmText}>
                MEDICENFERPY
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
