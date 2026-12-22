'use client'

import React, { useCallback, useRef } from 'react'
import { motion, useTransform } from 'framer-motion'
import { ArrowDown } from 'lucide-react'
import styles from './hero.module.scss'
import { useLenisScroll } from '@/hooks/useLenisScroll'
import { SplitLines } from '@/components/SplitWordsReveal/SplitWordsReveal'

import LinkedinIcon from '@/icons/LinkedinIcon'
import XIcon from '@/icons/XIcon'
import GithubIcon from '@/icons/GithubIcon'
import Link from '@/components/LocaleLink/LocaleLink'
import { useT } from '@/i18n/client'

const Hero = () => {
  const t = useT()
  const heroRef = useRef<HTMLElement>(null)
  const { elementProgressMotion, lenis } = useLenisScroll(heroRef as React.RefObject<HTMLElement>)

  const bgOpacity = useTransform(elementProgressMotion, [0, 1], [0.08, 0])
  const bgY = useTransform(elementProgressMotion, [0, 1], [0, -80])
  const arrowOpacity = useTransform(elementProgressMotion, [0, 0.6], [1, 0])

  const circularText = t.hero.badge

  const goContact = useCallback(() => {
    if (typeof window === 'undefined') return
    const el = document.getElementById('contact')
    if (!el) return

    const isMobile = window.innerWidth < 768
    if (lenis) {
      lenis.scrollTo(el, { offset: 0, immediate: isMobile })
      return
    }

    el.scrollIntoView({ behavior: isMobile ? 'auto' : 'smooth' })
  }, [lenis])

  return (
    <section ref={heroRef} className={styles.container}>
      <motion.div className={styles.bgWord} style={{ opacity: bgOpacity, y: bgY }}>
        MEDICENFERPY
      </motion.div>

      <div className={styles.scanline} />

      <div className={styles.content}>
        <div className={styles.heroText}>
          <div className={styles.label}>
            <SplitLines
              lines={[{ text: t.hero.label }]}
              stagger={0.028}
              delayChildren={0.05}
            />
          </div>

          <h1 className={styles.title}>
            <SplitLines
              rootBlock
              lines={[
                { text: t.hero.titleLine1 },
                { text: t.hero.titleLine2, className: styles.titleAccent },
              ]}
              stagger={0.055}
              delayChildren={0.12}
            />
          </h1>

          <motion.p
            className={styles.subtitle}
            initial={{ y: 22, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.65, delay: 0.52, ease: [0.22, 1, 0.36, 1] }}
          >
            {t.hero.subtitle}
          </motion.p>

          <motion.div
            className={styles.socialRow}
            initial={{ y: 18, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.62, ease: [0.22, 1, 0.36, 1] }}
          >
            <Link href="https://www.linkedin.com/in/feralarcon1995/" target="_blank" aria-label="LinkedIn">
              <LinkedinIcon />
            </Link>
            <Link href="https://github.com/feralarcon1995" target="_blank" aria-label="GitHub">
              <GithubIcon />
            </Link>
            <Link href="https://x.com/medicenferpy" target="_blank" aria-label="X">
              <XIcon />
            </Link>
          </motion.div>

          <motion.p
            className={styles.bottomNote}
            initial={{ y: 18, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.74, ease: [0.22, 1, 0.36, 1] }}
          >
            {t.hero.note}
          </motion.p>
        </div>

        <motion.button
          type="button"
          className={styles.badge}
          onClick={goContact}
          aria-label={t.hero.goContact}
        >
          <div className={styles.badgeSpin} aria-hidden="true">
            <svg viewBox="0 0 100 100" className={styles.badgeSvg}>
              <defs>
                <path
                  id="badgePath"
                  d="M50,50 m-40,0 a40,40 0 1,1 80,0 a40,40 0 1,1 -80,0"
                />
              </defs>
              <text className={styles.badgeText}>
                <textPath href="#badgePath" startOffset="0%">
                  {circularText}
                </textPath>
              </text>
            </svg>
          </div>
          <motion.div className={styles.badgeCenter} style={{ opacity: 1 }} whileHover={{ y: -2 }}>
            <ArrowDown size={26} />
          </motion.div>
        </motion.button>

        <motion.div className={styles.arrowPrompt} style={{ opacity: arrowOpacity }}>
          <span>{t.hero.scroll}</span>
          <ArrowDown size={18} />
        </motion.div>
      </div>
    </section>
  )
}

export default Hero