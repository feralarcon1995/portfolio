'use client'

import { useEffect } from 'react'
import { MQ, docTop, getGsap } from '@/lib/motion/motion'

export type CurtainPair = { under: string; over: string }

/**
 * Stacked "curtain" sections: while `over` slides up it covers `under`, which is held in place (counter-translated),
 * recedes (scale) and dims. Each section keeps its own solid background, so there are no colour flashes. The ranges
 * are numeric (document offsets), never measured from the transformed element. Tablet/desktop with motion only:
 * everywhere else the sections simply stack (rounded top edge + hairline from globals.css).
 */
export default function Curtains({ pairs }: { pairs: CurtainPair[] }) {
  useEffect(() => {
    let cancelled = false
    let revert = () => {}

    getGsap().then(({ gsap }) => {
      if (cancelled) return
      const mm = gsap.matchMedia()
      mm.add(MQ.desktop, () => {
        const cleanups: Array<() => void> = []
        const stacked = new Map<HTMLElement, number>()

        pairs.forEach(({ under, over }, index) => {
          const u = document.querySelector<HTMLElement>(under)
          const o = document.querySelector<HTMLElement>(over)
          if (!u || !o) return
          if (!stacked.has(u)) stacked.set(u, index)
          stacked.set(o, index + 1)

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

        return () => cleanups.forEach((fn) => fn())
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
