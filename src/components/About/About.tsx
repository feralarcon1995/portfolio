'use client'

import { useRef } from 'react'
import Image from 'next/image'
import Marquee from '@/components/motion/Marquee'
import RevealImage from '@/components/motion/RevealImage'
import Shape from '@/components/motion/Shape'
import SplitWords from '@/components/motion/SplitWords'
import { useT } from '@/i18n/client'
import { MQ } from '@/lib/motion/motion'
import { FINE_POINTER, wirePointerFx } from '@/lib/motion/pointer-fx'
import { useGsap } from '@/lib/motion/use-gsap'
import styles from './about.module.scss'

/** "React, Next.js, TypeScript" -> ["React", "Next.js", "TypeScript"] (same dictionary source, split for tags). */
function toTags(lines: string[]): string[] {
  return Array.from(new Set(lines.flatMap((line) => line.split(',').map((tag) => tag.trim()).filter(Boolean))))
}

export default function About() {
  const t = useT()
  const ref = useRef<HTMLDivElement>(null)

  const tags = toTags(t.about.coreStack)
  const { headlineStart, headlineAccent, headlineEnd } = t.about
  const endText = headlineEnd.join(' ')
  const endSeparator = /^[,.;:!?]/.test(endText) ? '' : ' '

  useGsap(ref, ({ gsap, mm, scope }) => {
    // Fact columns rise in one after the other.
    mm.add(MQ.motion, () => {
      gsap.from('[data-about-fact]', {
        opacity: 0,
        y: 40,
        duration: 1,
        ease: 'expo.out',
        stagger: 0.12,
        scrollTrigger: { trigger: '[data-about-facts]', start: 'top 85%', once: true },
      })
      gsap.from('[data-about-rule]', {
        scaleX: 0,
        transformOrigin: 'left center',
        duration: 1.4,
        ease: 'expo.out',
        scrollTrigger: { trigger: scope, start: 'top 80%', once: true },
      })
      gsap.from('[data-about-shape]', {
        scale: 0,
        rotation: -90,
        duration: 1,
        ease: 'back.out(1.6)',
        stagger: 0.1,
        scrollTrigger: { trigger: scope, start: 'top 70%', once: true },
      })
    })

    // Pointer tilt on the portrait (data-fx="tilt" lives on the RevealImage frame).
    mm.add(FINE_POINTER, () => wirePointerFx(gsap, scope))
  })

  return (
    <>
    <div id="about-stack" data-curtain-over className={styles.stack}>
      <section id="about" data-bg="paper" className={styles.container}>
        <div ref={ref} className={styles.inner}>
          <div className={styles.header}>
            <span className={styles.index}>{t.about.index}</span>
            <span className={styles.kicker}>{t.about.kicker}</span>
          </div>
          <span data-about-rule className={styles.rule} aria-hidden="true" />

          <h2 className={styles.headline}>
            <SplitWords as="span" text={headlineStart.join(' ')} />{' '}
            <SplitWords as="span" text={headlineAccent.join(' ')} className={styles.accent} />
            {endSeparator}
            <SplitWords as="span" text={endText} />
          </h2>

          <div className={styles.grid}>
            <div className={styles.media}>
              <RevealImage from="bottom" parallax tilt tiltLabel={t.about.profileLabel} className={styles.frame}>
                <Image
                  src="/images/me.png"
                  alt={t.about.imageAlt}
                  fill
                  sizes="(max-width: 900px) 100vw, 40vw"
                  className={styles.image}
                />
              </RevealImage>
              <span className={styles.profileLabel} aria-hidden="true">
                {t.about.profileLabel}
              </span>
              <span data-about-shape className={`${styles.shape} ${styles.shapeCircle}`} aria-hidden="true">
                <Shape kind="circle" size="100%" />
              </span>
              <span data-about-shape className={`${styles.shape} ${styles.shapePlus}`} aria-hidden="true">
                <Shape kind="plus" size="100%" />
              </span>
            </div>

            <div className={styles.copy}>
              <p className={styles.lead}>{t.about.lead1}</p>
              <p className={styles.lead}>{t.about.lead2}</p>

              <div data-about-facts className={styles.facts}>
                <div data-about-fact className={styles.fact}>
                  <span className={styles.factNo}>01</span>
                  <h3 className={styles.factTitle}>{t.about.originLabel}</h3>
                  <p className={styles.origin}>{t.about.outline1}</p>
                  <p className={styles.originSub}>{t.about.outline2}</p>
                </div>

                <div data-about-fact className={styles.fact}>
                  <span className={styles.factNo}>02</span>
                  <h3 className={styles.factTitle}>{t.about.coreTitle}</h3>
                  <ul className={styles.tags}>
                    {tags.map((tag) => (
                      <li key={tag} className={styles.tag}>
                        {tag}
                      </li>
                    ))}
                  </ul>
                </div>

                <div data-about-fact className={styles.fact}>
                  <span className={styles.factNo}>03</span>
                  <h3 className={styles.factTitle}>{t.about.focusTitle}</h3>
                  <ul className={styles.focusList}>
                    {t.about.focus.map((item) => (
                      <li key={item} className={styles.focusItem}>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>

    {/* Its own full-height stage (not inside the curtain stack): the journal only starts covering it once it has been seen. */}
    <div id="about-band" data-bg="red" className={styles.band} role="group" aria-label={t.about.marqueeLabel}>
      <Marquee items={tags} className={`${styles.bandRow} ${styles.bandPrimary}`} />
      <Marquee items={[...tags].reverse()} direction={-1} speed={1.25} className={`${styles.bandRow} ${styles.bandCross}`} />
    </div>
    </>
  )
}
