'use client'

import { useEffect, useRef } from 'react'
import { EASE_IN_OUT, EASE_OUT, getGsap, lockScroll, prefersReducedMotion, scheduleRefresh } from '@/lib/motion/motion'
import { markPreloaderDone, markPreloaderReveal } from '@/lib/motion/preloader-signal'
import { useT } from '@/i18n/client'
import styles from './preloader.module.scss'

const FAILSAFE_MS = 4500

/**
 * Cream intro, one continuous ~2s choreography: a ring + plus mark is stroke-drawn while the label
 * and a red counter run alongside; then the ring itself becomes the window (CSS mask scaled by --s)
 * that grows to cover the viewport and reveals the page. Plays on every full page load
 * (PreLoaderGate skips client-side navigations); skipped under reduced motion. Always ends by firing
 * the preloader signals so the hero never waits forever.
 */
export default function PreLoader({ onLoadingComplete }: { onLoadingComplete?: () => void }) {
  const t = useT()
  const rootRef = useRef<HTMLDivElement>(null)
  const completeRef = useRef(onLoadingComplete)

  useEffect(() => {
    completeRef.current = onLoadingComplete
  })

  useEffect(() => {
    let finished = false
    let cancelled = false
    let revert = () => {}

    const finish = () => {
      if (finished) return
      finished = true
      lockScroll(false)
      markPreloaderDone()
      scheduleRefresh(0)
      completeRef.current?.()
    }

    if (prefersReducedMotion()) {
      finish()
      return
    }

    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
    lockScroll(true)

    const failsafe = window.setTimeout(finish, FAILSAFE_MS)

    getGsap().then(({ gsap }) => {
      const root = rootRef.current
      const mark = root?.querySelector<SVGSVGElement>('[data-pl-mark]')
      if (cancelled || !root || !mark) return

      const ctx = gsap.context(() => {
        const count = root.querySelector<HTMLElement>('[data-pl-count]')
        const progress = { value: 0 }

        // The ring bounds define the window: scale it until its edge clears the farthest viewport corner.
        const rect = mark.getBoundingClientRect()
        const coverScale = (Math.hypot(window.innerWidth, window.innerHeight) / rect.width) * 1.06

        gsap
          .timeline({ onComplete: finish })
          .fromTo('[data-pl-ring]', { strokeDashoffset: 1000 }, { strokeDashoffset: 0, duration: 0.85, ease: 'power2.inOut' }, 0.05)
          .fromTo('[data-pl-plus]', { strokeDashoffset: 1000 }, { strokeDashoffset: 0, duration: 0.6, ease: 'power2.inOut' }, 0.3)
          .fromTo('[data-pl-label]', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.6, ease: EASE_OUT }, 0.2)
          .fromTo('[data-pl-counter]', { opacity: 0 }, { opacity: 1, duration: 0.4, ease: EASE_OUT }, 0.05)
          .to(
            progress,
            {
              value: 100,
              duration: 0.95,
              ease: 'power2.inOut',
              onUpdate: () => {
                if (count) count.textContent = String(Math.round(progress.value)).padStart(2, '0')
              },
            },
            0.05,
          )
          .to('[data-pl-label], [data-pl-counter]', { opacity: 0, y: -10, duration: 0.3, ease: 'power1.in' }, 0.9)
          .to('[data-pl-plus]', { opacity: 0, duration: 0.3, ease: 'power1.out' }, 0.9)
          .add(markPreloaderReveal, 1)
          .set(root, { '--h': 1 }, 1)
          .to(root, { '--s': coverScale, duration: 1, ease: EASE_IN_OUT }, 1)
          .to(mark, { opacity: 0, duration: 0.35, ease: 'power1.out' }, 1.6)
      }, root)

      revert = () => ctx.revert()
    })

    return () => {
      cancelled = true
      window.clearTimeout(failsafe)
      revert()
      lockScroll(false)
    }
  }, [])

  return (
    <div ref={rootRef} data-preloader className={styles.root} aria-hidden="true">
      <noscript>
        <style>{'[data-preloader]{display:none!important}'}</style>
      </noscript>
      <div className={styles.mask} />

      <div className={styles.stage}>
        <svg data-pl-mark viewBox="0 0 100 100" className={styles.mark} focusable="false">
          <circle
            data-pl-ring
            cx="50"
            cy="50"
            r="50"
            pathLength={1000}
            fill="none"
            stroke="var(--red, #c8291d)"
            strokeWidth={3}
            strokeDasharray="1000"
            strokeDashoffset="1000"
            vectorEffect="non-scaling-stroke"
            transform="rotate(-90 50 50)"
          />
          <path
            data-pl-plus
            d="M50 30V70M30 50H70"
            pathLength={1000}
            fill="none"
            stroke="var(--ink, #1a1110)"
            strokeWidth={3}
            strokeDasharray="1000"
            strokeDashoffset="1000"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>

      <p data-pl-label className={styles.label}>
        {t.preloader.brand}
      </p>

      <div data-pl-counter className={styles.counter}>
        <span data-pl-count>00</span>
        <span className={styles.percent}>%</span>
      </div>
    </div>
  )
}
