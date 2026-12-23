'use client'

import { useEffect, useRef, useState } from 'react'
import SplitWords from '@/components/motion/SplitWords'
import { useT } from '@/i18n/client'
import { EASE_OUT, MQ } from '@/lib/motion/motion'
import { useGsap } from '@/lib/motion/use-gsap'
import { CONTACT_EMAIL, CONTACT_MAILTO } from '@/lib/site'
import styles from './contact.module.scss'

const CHANNELS = [
  { id: 'linkedin', label: 'LinkedIn', handle: 'in/feralarcon1995', url: 'https://www.linkedin.com/in/feralarcon1995/' },
  { id: 'github', label: 'GitHub', handle: '@feralarcon1995', url: 'https://github.com/feralarcon1995' },
  { id: 'x', label: 'X', handle: '@medicenferpy', url: 'https://x.com/medicenferpy' },
] as const

const pad = (n: number) => String(n).padStart(2, '0')

/** Contact: no form. The email (huge, copyable) and the social channels are the content. */
export default function Contact() {
  const t = useT()
  const ref = useRef<HTMLElement>(null)
  const [copied, setCopied] = useState(false)
  const resetRef = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(resetRef.current), [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL)
      setCopied(true)
      window.clearTimeout(resetRef.current)
      resetRef.current = window.setTimeout(() => setCopied(false), 2200)
    } catch {
      // Clipboard blocked: the mailto link right next to it still works.
    }
  }

  useGsap(ref, ({ gsap, mm, scope }) => {
    mm.add(MQ.motion, () => {
      gsap.from('[data-contact-rule]', {
        scaleX: 0,
        transformOrigin: 'left center',
        duration: 1.4,
        ease: EASE_OUT,
        scrollTrigger: { trigger: scope, start: 'top 80%', once: true },
      })
      gsap.from('[data-contact-mail]', {
        yPercent: 110,
        duration: 1.1,
        ease: EASE_OUT,
        scrollTrigger: { trigger: '[data-contact-mail]', start: 'top 90%', once: true },
      })
      gsap.from('[data-contact-row]', {
        opacity: 0,
        y: 36,
        duration: 1,
        stagger: 0.1,
        ease: EASE_OUT,
        scrollTrigger: { trigger: '[data-contact-list]', start: 'top 88%', once: true },
      })
    })
  })

  return (
    <section ref={ref} id="contact" data-bg="paper" className={styles.section} aria-labelledby="contact-title">
      <div className={styles.inner}>
        <div className={styles.header}>
          <span>{t.contact.kicker}</span>
          <span className={styles.status}>
            <span className={styles.statusDot} aria-hidden="true" />
            {t.contact.ready}
          </span>
        </div>
        <span data-contact-rule className={styles.rule} aria-hidden="true" />

        <h2 id="contact-title" className={styles.title}>
          <SplitWords as="span" text={t.contact.titleStart} />{' '}
          <SplitWords as="span" text={t.contact.titleAccent} className={styles.accent} />
        </h2>

        <div className={styles.mailBlock}>
          <p className={styles.label}>{t.contact.emailLabel}</p>
          <span className={styles.mailMask}>
            <a data-contact-mail href={CONTACT_MAILTO} className={styles.mail} data-cursor data-cursor-label={t.contact.write}>
              {CONTACT_EMAIL}
            </a>
          </span>
          <button type="button" className={styles.copy} onClick={copy} aria-live="polite">
            {copied ? t.contact.copied : t.contact.copy}
          </button>
        </div>

        <h3 className={styles.label}>{t.contact.socialsTitle}</h3>
        <ul data-contact-list className={styles.list}>
          {CHANNELS.map((channel, index) => (
            <li key={channel.id} data-contact-row className={styles.row}>
              <a
                href={channel.url}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.link}
                data-cursor
                data-cursor-label={t.contact.visit}
              >
                <span className={styles.no} aria-hidden="true">
                  {pad(index + 1)}
                </span>
                <span className={styles.name}>{channel.label}</span>
                <span className={styles.handle}>{channel.handle}</span>
                <span className={styles.arrow} aria-hidden="true">
                  &#8599;
                </span>
              </a>
            </li>
          ))}
        </ul>

        <p className={styles.place}>{t.contact.path}</p>
      </div>
    </section>
  )
}
