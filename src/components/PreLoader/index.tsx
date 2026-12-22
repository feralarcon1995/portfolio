'use client'

import { useEffect, useRef } from 'react'
import { EASE_IN_OUT, EASE_OUT, getGsap, lockScroll, prefersReducedMotion, scheduleRefresh } from '@/lib/motion/motion'
import { markPreloaderDone, markPreloaderReveal } from '@/lib/motion/preloader-signal'
import { useT } from '@/i18n/client'
import styles from './preloader.module.scss'

/** Hard ceiling: the intro always ends, whatever is still loading. */
const FAILSAFE_MS = 3000
/** Fonts are awaited (so the Monument word never flashes in a fallback face), but never longer than this. */
const FONT_WAIT_MS = 700
const NICKNAME = 'Ferpy'

/**
 * Simple personal intro (~1.5s): a small greeting, then "Ferpy" in Monument Extended rises letter by letter from a
 * mask and the red dot pops in; after a short hold the whole cream panel slides up (rounded bottom edge) and the site
 * is revealed. The panel is fully opaque until it moves, and the component unmounts afterwards (PreLoaderGate).
 * Skipped under reduced motion; the failsafe always ends it.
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

    const fontsReady = Promise.race([
      document.fonts?.ready ?? Promise.resolve(),
      new Promise((resolve) => window.setTimeout(resolve, FONT_WAIT_MS)),
    ])

    Promise.all([getGsap(), fontsReady]).then(([{ gsap }]) => {
      const root = rootRef.current
      if (cancelled || !root) return

      const ctx = gsap.context(() => {
        gsap.set('[data-pl-letter]', { yPercent: 115 })
        gsap.set('[data-pl-dot]', { scale: 0 })
        gsap.set('[data-pl-hello]', { opacity: 0, y: 10 })

        gsap
          .timeline({ onComplete: finish })
          .to('[data-pl-hello]', { opacity: 1, y: 0, duration: 0.5, ease: EASE_OUT }, 0)
          .to('[data-pl-letter]', { yPercent: 0, duration: 0.7, stagger: 0.06, ease: EASE_OUT }, 0.1)
          .to('[data-pl-dot]', { scale: 1, duration: 0.45, ease: 'back.out(3)' }, 0.55)
          // hold ~250ms, then the panel slides up and the page is revealed
          .add(markPreloaderReveal, 1.0)
          .to('[data-pl-panel]', { yPercent: -100, duration: 0.65, ease: EASE_IN_OUT }, 1.0)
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
      <div data-pl-panel className={styles.panel}>
        <p data-pl-hello className={styles.hello}>
          {t.preloader.hello}
        </p>
        <p className={styles.word}>
          {Array.from(NICKNAME).map((letter, i) => (
            <span key={i} className={styles.mask}>
              <span data-pl-letter className={styles.letter}>
                {letter}
              </span>
            </span>
          ))}
          <span data-pl-dot className={styles.dot}>
            &bull;
          </span>
        </p>
      </div>
    </div>
  )
}
