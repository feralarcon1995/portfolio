'use client'

import { useRef } from 'react'
import Image from 'next/image'
import RevealSection from '@/components/motion/RevealSection'
import type { ProjectDetailGalleryItem } from '@/lib/projectDetailViewModel'
import { FINE_POINTER } from '@/lib/motion/pointer-fx'
import { useGsap } from '@/lib/motion/use-gsap'
import styles from './projectGallery.module.scss'

const MIN = 33
const MAX = 67
const LERP = 0.15

function chunkPairs<T>(items: T[]): T[][] {
  const rows: T[][] = []
  for (let i = 0; i < items.length; i += 2) rows.push(items.slice(i, i + 2))
  return rows
}

/**
 * Mouse-scale gallery: images come in pairs and the pair's widths trade between 33% and 67% following
 * the pointer's x position (lerped each frame). Mobile stacks; reduced motion stays 50/50.
 */
export default function ProjectGallery({ items, label }: { items: ProjectDetailGalleryItem[]; label: string }) {
  const ref = useRef<HTMLElement>(null)

  useGsap(ref, ({ gsap, mm, scope }) => {
    mm.add(`(min-width: 768px) and ${FINE_POINTER}`, () => {
      const cleanups: Array<() => void> = []

      scope.querySelectorAll<HTMLElement>('[data-gallery-pair]').forEach((row) => {
        let left = 50
        let target = 50

        const tick = () => {
          left += (target - left) * LERP
          if (Math.abs(target - left) < 0.02) {
            left = target
            gsap.ticker.remove(tick)
          }
          row.style.setProperty('--wl', left.toFixed(3))
          row.style.setProperty('--wr', (100 - left).toFixed(3))
        }
        const run = () => {
          gsap.ticker.remove(tick)
          gsap.ticker.add(tick)
        }
        const onMove = (event: PointerEvent) => {
          const rect = row.getBoundingClientRect()
          const progress = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width))
          // Pointer on the left -> left image grows toward 67%.
          target = MAX - progress * (MAX - MIN)
          run()
        }
        const onLeave = () => {
          target = 50
          run()
        }

        row.addEventListener('pointermove', onMove)
        row.addEventListener('pointerleave', onLeave)
        cleanups.push(() => {
          row.removeEventListener('pointermove', onMove)
          row.removeEventListener('pointerleave', onLeave)
          gsap.ticker.remove(tick)
          row.style.removeProperty('--wl')
          row.style.removeProperty('--wr')
        })
      })

      return () => cleanups.forEach((fn) => fn())
    })
  })

  return (
    <section ref={ref} className={styles.gallery} aria-label={label}>
      {chunkPairs(items).map((pair, rowIndex) => (
        <RevealSection
          as="div"
          key={rowIndex}
          className={`${styles.pair} ${pair.length === 1 ? styles.single : ''}`}
        >
          <div data-gallery-pair className={styles.row}>
            {pair.map((item, i) => (
              <figure key={item.src} className={`${styles.figure} ${styles[item.aspect]}`} data-side={i === 0 ? 'l' : 'r'}>
                <div className={styles.media}>
                  <Image
                    src={item.src}
                    alt={item.alt}
                    fill
                    sizes={pair.length === 1 ? '100vw' : '(max-width: 767px) 100vw, 67vw'}
                    className={styles.image}
                  />
                </div>
                <figcaption className={styles.caption}>
                  <span className={styles.captionNo} aria-hidden="true">
                    {String(rowIndex * 2 + i + 1).padStart(2, '0')}
                  </span>
                  <span>{item.caption}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </RevealSection>
      ))}
    </section>
  )
}
