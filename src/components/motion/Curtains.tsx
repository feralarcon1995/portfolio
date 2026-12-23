'use client'

import { useLayoutEffect } from 'react'
import { MQ, docTop, getGsap } from '@/lib/motion/motion'

/** `pin`: hold `under` perfectly still on every viewport (no recede/dim), e.g. a backdrop band. */
export type CurtainPair = { under: string; over: string; pin?: boolean }

/**
 * Stacked "curtain" sections: while `over` slides up it covers `under`. Each section keeps its own solid background,
 * so there are no colour flashes. Under reduced motion the sections simply stack (rounded top edge + hairline from
 * globals.css).
 *
 * - Tablet/desktop: `under` is held in place by counter-translation (numeric document offsets, never measured from the
 *   transformed element), recedes (scale) and dims.
 * - Phones (and any pair with `pin`): `under` is pinned (position: fixed, no transform) once its top reaches the viewport top, so it stays
 *   perfectly still at full size while `over` scrolls across it. A transform scrubbed against native touch scrolling
 *   lags a frame behind and visibly wobbles; a pin does not.
 */
export default function Curtains({ pairs }: { pairs: CurtainPair[] }) {
  // Layout effect: pins wrap elements in a .pin-spacer that must be reverted before React detaches the DOM.
  useLayoutEffect(() => {
    let cancelled = false
    let revert = () => {}

    getGsap().then(({ gsap, ScrollTrigger }) => {
      if (cancelled) return
      const mm = gsap.matchMedia()
      mm.add({ desktop: MQ.desktop, mobile: MQ.mobile }, (context) => {
        const { desktop } = context.conditions as { desktop: boolean; mobile: boolean }
        const cleanups: Array<() => void> = []
        const resolved = pairs.flatMap(({ under, over, pin = false }) => {
          const u = document.querySelector<HTMLElement>(under)
          const o = document.querySelector<HTMLElement>(over)
          return u && o ? [{ u, o, pin }] : []
        })

        // Stacking first (pins snapshot inline styles when created): each `over` paints above its `under`.
        const stacked = new Map<HTMLElement, number>()
        resolved.forEach(({ u, o }, index) => {
          if (!stacked.has(u)) stacked.set(u, index)
          stacked.set(o, index + 1)
        })
        stacked.forEach((z, el) => {
          el.style.position = 'relative'
          el.style.zIndex = String(z)
        })
        cleanups.push(() =>
          stacked.forEach((_, el) => {
            el.style.removeProperty('z-index')
            el.style.removeProperty('position')
          }),
        )

        resolved.forEach(({ u, o, pin: pinned }) => {
          if (!desktop || pinned) {
            const pin = ScrollTrigger.create({
              trigger: u,
              // A section taller than the viewport is pinned once its bottom is reached, so all of it is seen first.
              start: () => (u.offsetHeight > window.innerHeight + 1 ? 'bottom bottom' : 'top top'),
              endTrigger: o,
              end: 'top top',
              pin: u,
              pinSpacing: false,
              invalidateOnRefresh: true,
            })
            cleanups.push(() => pin.kill(true))
            return
          }

          const dim = document.createElement('span')
          dim.className = 'curtain-dim'
          dim.setAttribute('aria-hidden', 'true')
          u.appendChild(dim)

          const start = () => docTop(o) - window.innerHeight
          const end = () => docTop(o)
          const origin = () => {
            const center = start() + window.innerHeight / 2 - docTop(u)
            return `50% ${Math.round(Math.min(u.offsetHeight, Math.max(0, center)))}px`
          }

          const tl = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              start,
              end,
              scrub: true,
              invalidateOnRefresh: true,
              onRefresh: () => {
                gsap.set(u, { transformOrigin: origin() })
              },
              onUpdate: (self) => {
                u.style.visibility = self.progress >= 1 ? 'hidden' : ''
              },
            },
          })
          tl.to(u, { y: () => window.innerHeight, scale: 0.92 }, 0).to(dim, { opacity: 0.5 }, 0)

          cleanups.push(() => {
            tl.scrollTrigger?.kill()
            tl.kill()
            gsap.set(u, { clearProps: 'transform,transformOrigin,visibility' })
            dim.remove()
          })
        })

        // Reverse order: pins are reverted before the stacking styles they snapshotted.
        return () => cleanups.reverse().forEach((fn) => fn())
      })
      revert = () => mm.revert()
    })

    return () => {
      cancelled = true
      revert()
    }
  }, [pairs])

  return null
}
