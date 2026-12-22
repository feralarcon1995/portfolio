'use client'

import { useEffect, useRef } from 'react'
import { EASE_IN_OUT, EASE_OUT, getGsap, lockScroll, prefersReducedMotion, scheduleRefresh } from '@/lib/motion/motion'
import { markPreloaderDone, markPreloaderReveal } from '@/lib/motion/preloader-signal'
import Shape from '@/components/motion/Shape'
import { useT } from '@/i18n/client'
import styles from './preloader.module.scss'

const SEEN_KEY = 'portfolio:preloader-seen'
const FAILSAFE_MS = 4500

function wasSeen(): boolean {
  try {
    return window.sessionStorage.getItem(SEEN_KEY) === '1'
  } catch {
    return false
  }
}

function markSeen(): void {
  try {
    window.sessionStorage.setItem(SEEN_KEY, '1')
  } catch {
    /* storage unavailable: the preloader simply plays again next visit */
  }
}

/**
 * Cream intro screen: red counter 0 -> 100, then a circular "window" opens over the page.
 * Plays once per browser session; skipped under reduced motion. Always ends by firing the
 * preloader signals so the hero never waits forever.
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
      markSeen()
      markPreloaderDone()
      scheduleRefresh(0)
      completeRef.current?.()
    }

    if (prefersReducedMotion() || wasSeen()) {
      finish()
      return
    }

    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
    lockScroll(true)

    const failsafe = window.setTimeout(finish, FAILSAFE_MS)

    getGsap().then(({ gsap }) => {
      const root = rootRef.current
      if (cancelled || !root) return

      const ctx = gsap.context(() => {
        const count = root.querySelector<HTMLElement>('[data-pl-count]')
        const bar = root.querySelector<HTMLElement>('[data-pl-bar]')
        const progress = { value: 0 }

        gsap.set('[data-pl-in]', { opacity: 0, yPercent: 40 })
        gsap.set(bar, { scaleX: 0, transformOrigin: 'left center' })

        gsap
          .timeline({ onComplete: finish })
          .to('[data-pl-in]', { opacity: 1, yPercent: 0, duration: 0.8, ease: EASE_OUT, stagger: 0.08 }, 0)
          .to(
            progress,
            {
              value: 100,
              duration: 1.7,
              ease: 'power2.inOut',
              onUpdate: () => {
                if (count) count.textContent = String(Math.round(progress.value)).padStart(2, '0')
                if (bar) gsap.set(bar, { scaleX: progress.value / 100 })
              },
            },
            0.1,
          )
          .to('[data-pl-spin]', { rotation: 360, duration: 3, ease: 'none' }, 0)
          .to('[data-pl-in]', { opacity: 0, yPercent: -30, duration: 0.45, ease: 'power2.in', stagger: 0.04 }, 1.95)
          .add(markPreloaderReveal, 2.3)
          .to(root, { '--r': 150, duration: 1.15, ease: EASE_IN_OUT }, 2.2)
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

  const year = new Date().getFullYear()

  return (
    <div ref={rootRef} data-preloader className={styles.root} aria-hidden="true">
      <noscript>
        <style>{'[data-preloader]{display:none!important}'}</style>
      </noscript>
      <div className={styles.mask} />

      <div className={styles.content}>
        <div className={styles.top}>
          <span data-pl-in className={styles.brand}>
            MEDICENFERPY
          </span>
          <span data-pl-in className={styles.status}>
            {t.preloader.initializing}
          </span>
        </div>

        <div data-pl-in className={styles.shapes}>
          <Shape kind="plus" size="clamp(2rem, 6vw, 4.5rem)" className={styles.shapeInk} />
          <span data-pl-spin className={styles.spin}>
            <Shape kind="ring" size="clamp(2rem, 6vw, 4.5rem)" className={styles.shapeRed} />
          </span>
          <Shape kind="half-circle" size="clamp(2rem, 6vw, 4.5rem)" className={styles.shapeInk} />
        </div>

        <div className={styles.bottom}>
          <div data-pl-in className={styles.counter}>
            <span data-pl-count>00</span>
            <span className={styles.percent}>%</span>
          </div>
          <div className={styles.meta}>
            <div data-pl-in className={styles.rule}>
              <span data-pl-bar className={styles.bar} />
            </div>
            <div data-pl-in className={styles.footnote}>
              <span>{t.preloader.brand}</span>
              <span>
                &copy;{year} {t.preloader.copy}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
