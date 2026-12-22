'use client'

import { useRef } from 'react'
import Image from 'next/image'
import { MQ } from '@/lib/motion/motion'
import { useGsap } from '@/lib/motion/use-gsap'
import styles from './zoomParallax.module.scss'

/** Final scale of each tile; the first one is the centered tile that lands on the viewport. */
const SCALES_DESKTOP = [4, 5, 6, 5, 6, 8, 9]
const SCALES_MOBILE = [3.2, 3.6, 4, 4.4, 4.8]
const MOBILE_TILES = SCALES_MOBILE.length

/**
 * Zoom-parallax interlude: the section pins for ~2 extra viewports while a composition of project covers
 * scales outward from the center tile. Decorative (aria-hidden); a static grid under reduced motion.
 */
export default function ZoomParallax({ images }: { images: string[] }) {
  const ref = useRef<HTMLElement>(null)
  const tiles = images.slice(0, SCALES_DESKTOP.length)

  useGsap(ref, ({ gsap, mm, scope }) => {
    const build = (scales: number[], travel: string) => () => {
      const nodes = Array.from(scope.querySelectorAll<HTMLElement>('[data-zoom-tile]')).slice(0, scales.length)
      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: scope,
          start: 'top top',
          end: `+=${travel}`,
          pin: true,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      })
      nodes.forEach((node, i) => timeline.to(node, { scale: scales[i] }, 0))
      return () => {
        gsap.set(nodes, { clearProps: 'transform' })
      }
    }

    mm.add(MQ.desktop, build(SCALES_DESKTOP, '200%'))
    mm.add(MQ.mobile, build(SCALES_MOBILE, '130%'))
  })

  if (tiles.length === 0) return null

  return (
    <section ref={ref} data-bg="ink" className={styles.section} aria-hidden="true">
      <div className={styles.stage}>
        {tiles.map((src, i) => (
          <div
            key={src}
            data-zoom-tile
            className={`${styles.tile} ${styles[`tile${i}`]} ${i >= MOBILE_TILES ? styles.desktopOnly : ''}`}
          >
            <div className={styles.frame}>
              <Image src={src} alt="" fill sizes={i === 0 ? '30vw' : '36vw'} className={styles.image} quality={70} />
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
