'use client'

import { useEffect, useRef } from 'react'
import { getGsap } from '@/lib/motion/motion'
import { registerTransitionController } from '@/lib/motion/page-transition'
import styles from './pageTransition.module.scss'

const COLUMNS = 6

/**
 * Persistent (lives in the layout) stair overlay: ink columns rise, red columns follow, the route changes,
 * then red leaves first and ink after. Decorative; blocks pointer events only while it is covering.
 */
export default function PageTransitionOverlay() {
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    let disposed = false

    getGsap().then(({ gsap }) => {
      if (disposed) return
      const ink = Array.from(root.querySelectorAll<HTMLElement>('[data-col="ink"]'))
      const red = Array.from(root.querySelectorAll<HTMLElement>('[data-col="red"]'))
      gsap.set([...ink, ...red], { scaleY: 0 })

      const run = (build: (tl: ReturnType<typeof gsap.timeline>) => void, active: boolean) =>
        new Promise<void>((resolve) => {
          root.style.pointerEvents = 'auto'
          const tl = gsap.timeline({
            onComplete: () => {
              root.style.pointerEvents = active ? 'auto' : 'none'
              resolve()
            },
          })
          build(tl)
        })

      registerTransitionController({
        cover: () =>
          run((tl) => {
            gsap.set([...ink, ...red], { transformOrigin: '50% 100%' })
            tl.to(ink, { scaleY: 1, duration: 0.7, ease: 'expo.inOut', stagger: 0.05 }, 0)
            tl.to(red, { scaleY: 1, duration: 0.7, ease: 'expo.inOut', stagger: 0.05 }, 0.12)
          }, true),
        reveal: () =>
          run((tl) => {
            gsap.set([...ink, ...red], { transformOrigin: '50% 0%' })
            tl.to(red, { scaleY: 0, duration: 0.8, ease: 'expo.inOut', stagger: { each: 0.05, from: 'end' } }, 0)
            tl.to(ink, { scaleY: 0, duration: 0.8, ease: 'expo.inOut', stagger: { each: 0.05, from: 'end' } }, 0.1)
          }, false),
      })
    })

    return () => {
      disposed = true
      registerTransitionController(null)
    }
  }, [])

  return (
    <div ref={rootRef} className={styles.root} aria-hidden="true">
      {(['ink', 'red'] as const).map((tone) => (
        <div key={tone} className={styles.layer}>
          {Array.from({ length: COLUMNS }, (_, i) => (
            <span key={i} data-col={tone} className={`${styles.col} ${tone === 'ink' ? styles.ink : styles.red}`} />
          ))}
        </div>
      ))}
    </div>
  )
}
