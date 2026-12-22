'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { ArrowUp } from 'lucide-react'
import MagneticButton from '@/components/motion/MagneticButton'
import RollLink from '@/components/motion/RollLink'
import { useT } from '@/i18n/client'
import { MQ, getLenis } from '@/lib/motion/motion'
import { useGsap } from '@/lib/motion/use-gsap'
import { CONTACT_MAILTO } from '@/lib/site'
import styles from './Footer.module.scss'

const WORDMARK = 'MEDICENFERPY'
const TIME_ZONE = 'America/Argentina/Buenos_Aires'

const connectLinks = [
  { id: 'email', label: 'EMAIL', url: CONTACT_MAILTO },
  { id: 'github', label: 'GITHUB', url: 'https://github.com/feralarcon1995' },
  { id: 'linkedin', label: 'LINKEDIN', url: 'https://www.linkedin.com/in/feralarcon1995/' },
  { id: 'readcv', label: 'READ.CV', url: 'https://read.cv/' },
]

function useBuenosAiresTime(): string {
  const [time, setTime] = useState('')
  useEffect(() => {
    const formatter = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: TIME_ZONE })
    const tick = () => setTime(formatter.format(new Date()))
    tick()
    const id = window.setInterval(tick, 15_000)
    return () => window.clearInterval(id)
  }, [])
  return time
}

export default function Footer() {
  const t = useT()
  const ref = useRef<HTMLElement>(null)
  const wordmarkRef = useRef<HTMLDivElement>(null)
  const badgePathId = `footer-badge-${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const year = new Date().getFullYear()
  const time = useBuenosAiresTime()

  const navigateLinks = [
    { id: 'selected', label: t.footer.selectedWorks, url: '/#projects' },
    { id: 'manifesto', label: t.footer.manifesto, url: '/#about' },
    { id: 'init', label: t.footer.initSync, url: '/#contact' },
  ]

  // Fit the wordmark to the container width (needs the real font metrics).
  useEffect(() => {
    const box = wordmarkRef.current
    if (!box) return
    const text = box.querySelector<HTMLElement>('[data-footer-text]')
    if (!text) return
    let frame = 0
    const fit = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        text.style.fontSize = '100px'
        const natural = text.scrollWidth
        if (natural > 0) text.style.fontSize = `${(box.clientWidth / natural) * 100 * 0.995}px`
      })
    }
    fit()
    document.fonts?.ready.then(fit)
    const observer = new ResizeObserver(fit)
    observer.observe(box)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [])

  useGsap(ref, ({ gsap, mm }) => {
    mm.add(MQ.motion, () => {
      // Giant wordmark rises letter by letter as the page reaches the bottom.
      gsap.fromTo(
        '[data-footer-letter]',
        { yPercent: 115 },
        {
          yPercent: 0,
          ease: 'none',
          stagger: 0.05,
          scrollTrigger: { trigger: '[data-footer-wordmark]', start: 'top bottom', end: 'bottom bottom', scrub: 0.8 },
        },
      )
      gsap.fromTo(
        '[data-footer-meta]',
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          stagger: 0.08,
          ease: 'expo.out',
          scrollTrigger: { trigger: '[data-footer-meta]', start: 'top 92%', once: true },
        },
      )
    })
  })

  const scrollToTop = () => {
    const lenis = getLenis()
    if (lenis) lenis.scrollTo(0)
    else window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer ref={ref} id="footer" data-bg="ink" className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.top}>
          <p data-footer-meta className={styles.lead}>
            {t.footer.brandSub}
          </p>

          <div data-footer-meta className={styles.badge} aria-hidden="true">
            <svg viewBox="0 0 100 100" className={styles.badgeSvg} focusable="false">
              <defs>
                <path id={badgePathId} d="M50,50 m-40,0 a40,40 0 1,1 80,0 a40,40 0 1,1 -80,0" />
              </defs>
              <text className={styles.badgeText}>
                <textPath href={`#${badgePathId}`} startOffset="0%">
                  {t.footer.badgeText}
                </textPath>
              </text>
            </svg>
            <span className={styles.badgeCenter} />
          </div>
        </div>

        <div className={styles.columns}>
          <nav data-footer-meta className={styles.col} aria-label={t.footer.navigate}>
            <h3 className={styles.colTitle}>{t.footer.navigate}</h3>
            <ul className={styles.list}>
              {navigateLinks.map((item) => (
                <li key={item.id}>
                  <RollLink href={item.url} className={styles.link}>
                    {item.label}
                  </RollLink>
                </li>
              ))}
            </ul>
          </nav>

          <nav data-footer-meta className={styles.col} aria-label={t.footer.connect}>
            <h3 className={styles.colTitle}>{t.footer.connect}</h3>
            <ul className={styles.list}>
              {connectLinks.map((item) => (
                <li key={item.id}>
                  <RollLink href={item.url} className={styles.link}>
                    {item.label}
                  </RollLink>
                </li>
              ))}
            </ul>
          </nav>

          <div data-footer-meta className={styles.col}>
            <h3 className={styles.colTitle}>{t.footer.location}</h3>
            <p className={styles.place}>{t.nav.location}</p>
            <p className={styles.time}>
              <span className={styles.timeLabel}>{t.footer.localTime}</span>
              <span className={styles.timeValue} suppressHydrationWarning>
                {time || '--:--'}
              </span>
            </p>
          </div>

          <div data-footer-meta className={`${styles.col} ${styles.colEnd}`}>
            <MagneticButton tone="paper" onClick={scrollToTop} className={styles.toTop}>
              {t.footer.backToTop}
              <ArrowUp size={16} aria-hidden="true" />
            </MagneticButton>
          </div>
        </div>

        <div className={styles.bottom}>
          <p className={styles.rights}>
            © {year} {t.footer.rights}
          </p>
          <p className={styles.end}>{t.footer.endOfTransmission}</p>
        </div>
      </div>

      <div ref={wordmarkRef} data-footer-wordmark className={styles.wordmark} role="img" aria-label={WORDMARK}>
        <span data-footer-text className={styles.wordmarkText} aria-hidden="true">
          {WORDMARK.split('').map((letter, index) => (
            <span key={index} className={styles.letterMask}>
              <span data-footer-letter className={styles.letter}>
                {letter}
              </span>
            </span>
          ))}
        </span>
      </div>
    </footer>
  )
}
