'use client'

import React, { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { motion, useSpring, useTransform } from 'framer-motion'
import { useLenisScroll } from '@/hooks/useLenisScroll'
import { SplitInline } from '@/components/SplitWordsReveal/SplitWordsReveal'
import styles from './about.module.scss'
import { useT } from '@/i18n/client'

const About = React.memo(() => {
  const t = useT()
  const sectionRef = useRef<HTMLElement | null>(null)
  const { elementProgressMotion } = useLenisScroll(sectionRef as unknown as React.RefObject<HTMLElement>)
  const [isMobile, setIsMobile] = useState(() => {
    if (typeof window === 'undefined') return false
    return window.innerWidth < 768
  })

  useEffect(() => {
    setIsMobile(window.innerWidth < 768)
  }, [])

  // Ajuste del timing: tu "centro visual" ocurre antes de 0.5 en algunos layouts,
  // así que evitamos que el título/info se desarmen demasiado pronto.
  // Evita que el headline invada la capa del "outline" cuando la sección está centrada.
  const titleY = useTransform(elementProgressMotion, [0, 0.6, 1], [0, -72, -110])
  const titleOpacity = useTransform(elementProgressMotion, [0, 0.65, 1], [1, 1, 0])

  const contentX = useTransform(elementProgressMotion, [0, 0.8, 1], [0, 120, 220])
  const contentOpacity = useTransform(elementProgressMotion, [0, 0.65, 1], [1, 1, 0.08])

  const imageX = useTransform(elementProgressMotion, [0, 1], [0, 140])
  const imageScale = useTransform(elementProgressMotion, [0, 1], [1, 0.92])

  const outline1Y = useTransform(elementProgressMotion, [0, 1], [0, -35])
  const outline2Y = useTransform(elementProgressMotion, [0, 1], [0, -95])

  const smoothTitleY = useSpring(titleY, { stiffness: 80, damping: 25 })
  const smoothTitleOpacity = useSpring(titleOpacity, { stiffness: 100, damping: 30 })
  const smoothContentX = useSpring(contentX, { stiffness: 60, damping: 20 })
  const smoothContentOpacity = useSpring(contentOpacity, { stiffness: 70, damping: 25 })
  const smoothImageX = useSpring(imageX, { stiffness: 50, damping: 18 })
  const smoothImageScale = useSpring(imageScale, { stiffness: 60, damping: 22 })

  return (
    <section ref={sectionRef} className={styles.container} id="about">
      <div className={styles.bgLines} aria-hidden="true">
        <motion.div
          className={styles.outline1}
          style={{
            opacity: 0.09,
            y: isMobile ? 0 : outline1Y,
          }}
        >
          {t.about.outline1}
        </motion.div>
        <motion.div
          className={styles.outline2}
          style={{
            opacity: 0.06,
            y: isMobile ? 0 : outline2Y,
          }}
        >
          {t.about.outline2}
        </motion.div>
      </div>

      <div className={styles.grid}>
        <motion.div
          className={styles.imageCard}
          style={{
            x: isMobile ? 0 : smoothImageX,
            scale: isMobile ? 1 : smoothImageScale,
          }}
        >
          <Image
            src="/images/me.png"
            alt={t.about.imageAlt}
            fill
            sizes="(max-width: 768px) 100vw, 42vw"
            className={styles.image}
            loading="lazy"
          />
          <div className={styles.imageBorder} aria-hidden="true" />
          <div className={styles.profileLabel} aria-hidden="true">
            {t.about.profileLabel}
          </div>
        </motion.div>

        <motion.div
          className={styles.manifesto}
          style={{ x: isMobile ? 0 : smoothContentX, opacity: isMobile ? 1 : smoothContentOpacity }}
        >
          <div className={styles.kicker}>
            <span className={styles.kickerLine} />
            <span className={styles.kickerText}>{t.about.kicker}</span>
          </div>

          <motion.h2
            style={{
              y: isMobile ? 0 : smoothTitleY,
              opacity: isMobile ? 1 : smoothTitleOpacity,
            }}
            className={styles.headline}
          >
            <SplitInline
              segments={[
                { words: t.about.headlineStart },
                { words: t.about.headlineAccent, className: styles.italic },
                { words: t.about.headlineEnd },
              ]}
              delayChildren={0.06}
            />
          </motion.h2>

          <p className={styles.lead}>
            {t.about.lead1}
          </p>

          <p className={styles.lead}>
            {t.about.lead2}
          </p>

          <div className={styles.blocks}>
            <div className={styles.block}>
              <div className={styles.blockTitleRow}>
                <span className={styles.dot} />
                <span className={styles.blockTitle}>{t.about.coreTitle}</span>
              </div>
              {t.about.coreStack.map((item) => (
                <div key={item} className={styles.blockValue}>{item}</div>
              ))}

            </div>
            <div className={styles.block}>
              <div className={styles.blockTitleRow}>
                <span className={styles.dot} />
                <span className={styles.blockTitle}>{t.about.focusTitle}</span>
              </div>
              {t.about.focus.map((item) => (
                <div key={item} className={styles.blockValue}>{item}</div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
})

About.displayName = 'About'

export default About
