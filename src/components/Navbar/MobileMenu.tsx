'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from '@/components/LocaleLink/LocaleLink'
import Shape from '@/components/motion/Shape'
import { getGsap, lockScroll, prefersReducedMotion } from '@/lib/motion/motion'
import { useT } from '@/i18n/client'
import LanguageSwitcher from './LanguageSwitcher'
import { menuNavItems, menuPreviews } from './nav-items'
import styles from './mobileMenu.module.scss'

const CLIP_CLOSED = 'circle(0% at calc(100% - 2.5rem) 2.5rem)'
const CLIP_OPEN = 'circle(160% at calc(100% - 2.5rem) 2.5rem)'

/** Label split into per-character spans (for the staggered entry); assistive tech reads the plain text. */
function Chars({ text }: { text: string }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {Array.from(text).map((char, i) => (
          <span key={i} data-menu-char className={styles.char}>
            {char === ' ' ? ' ' : char}
          </span>
        ))}
      </span>
    </>
  )
}

interface MobileMenuProps {
  /** Called after the closing animation finished and the menu can unmount. */
  onClosed: () => void
  onNavigate: (path: string) => void
  activeHref: string
}

/** Full-screen menu. Opens with a circle growing from the top-right corner; traps focus; Escape closes. */
export default function MobileMenu({ onClosed, onNavigate, activeHref }: MobileMenuProps) {
  const t = useT()
  const rootRef = useRef<HTMLDivElement>(null)
  const closingRef = useRef(false)
  const afterRef = useRef<(() => void) | undefined>(undefined)
  const onClosedRef = useRef(onClosed)
  const [preview, setPreview] = useState<number | null>(null)

  useEffect(() => {
    onClosedRef.current = onClosed
  })

  const requestClose = useCallback((after?: () => void) => {
    if (closingRef.current) return
    closingRef.current = true
    afterRef.current = after
    const root = rootRef.current
    const done = () => {
      onClosedRef.current()
      // Let the menu unmount and unlock scroll before scrolling to the target.
      const after = afterRef.current
      if (after) window.setTimeout(after, 80)
    }
    if (!root || prefersReducedMotion()) {
      done()
      return
    }
    getGsap().then(({ gsap }) => {
      gsap.to(root, { clipPath: CLIP_CLOSED, duration: 0.7, ease: 'expo.inOut', onComplete: done })
    })
  }, [])

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    lockScroll(true)

    const focusables = () => Array.from(root.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'))
    focusables()[0]?.focus({ preventScroll: true })

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        requestClose()
        return
      }
      if (event.key !== 'Tab') return
      const items = focusables()
      const first = items[0]
      const last = items[items.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last?.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first?.focus()
      }
    }
    window.addEventListener('keydown', onKey)

    let revert = () => {}
    let cancelled = false
    if (!prefersReducedMotion()) {
      getGsap().then(({ gsap }) => {
        if (cancelled) return
        const ctx = gsap.context(() => {
          gsap.fromTo(root, { clipPath: CLIP_CLOSED }, { clipPath: CLIP_OPEN, duration: 0.95, ease: 'expo.inOut' })
          // Rows enter one after another; inside each row the characters rise with a short stagger.
          const rows = gsap.utils.toArray<HTMLElement>('[data-menu-row]')
          rows.forEach((row, i) => {
            gsap.fromTo(
              row.querySelectorAll('[data-menu-char]'),
              { yPercent: 115 },
              { yPercent: 0, duration: 1, stagger: 0.025, ease: 'expo.out', delay: 0.35 + i * 0.09 },
            )
          })
          gsap.fromTo('[data-menu-index]', { opacity: 0 }, { opacity: 1, duration: 0.6, stagger: 0.09, delay: 0.5 })
          gsap.fromTo('[data-menu-fade]', { opacity: 0 }, { opacity: 1, duration: 0.6, delay: 0.7 })
        }, root)
        revert = () => ctx.revert()
      })
    }

    return () => {
      cancelled = true
      window.removeEventListener('keydown', onKey)
      revert()
      lockScroll(false)
    }
  }, [requestClose])

  const year = new Date().getFullYear()

  return (
    <div
      ref={rootRef}
      id="site-menu"
      role="dialog"
      aria-modal="true"
      aria-label={t.nav.siteMenu}
      className={styles.root}
    >
      <div className={styles.top}>
        <Link href="/" className={styles.brand} onClick={() => requestClose()} aria-label={t.nav.home}>
          <Shape kind="circle" size="0.7em" className={styles.brandDot} />
          <span>MEDICENFERPY</span>
        </Link>
        <div className={styles.topRight}>
          <LanguageSwitcher />
          <button type="button" className={styles.close} onClick={() => requestClose()} aria-label={t.nav.closeMenu}>
            <span className={styles.closeLabel}>{t.nav.close}</span>
            <span aria-hidden="true" className={styles.closeX}>
              &times;
            </span>
          </button>
        </div>
      </div>

      <ul className={styles.list} onPointerLeave={() => setPreview(null)}>
        {menuNavItems.map((item, index) => (
          <li
            key={item.href}
            data-menu-row
            className={styles.row}
            onPointerEnter={() => setPreview(index)}
            onFocus={() => setPreview(index)}
            onBlur={() => setPreview(null)}
          >
            <span data-menu-index className={styles.rowIndex} aria-hidden="true">
              {String(index + 1).padStart(2, '0')}
            </span>
            <span className={styles.mask}>
              <a
                href={item.href}
                aria-current={activeHref === item.href ? 'true' : undefined}
                className={`${styles.anchor} ${activeHref === item.href ? styles.anchorActive : ''}`}
                onClick={(event) => {
                  event.preventDefault()
                  requestClose(() => onNavigate(item.href))
                }}
              >
                <Chars text={t.nav[item.key]} />
              </a>
            </span>
          </li>
        ))}
      </ul>

      <div className={styles.previews} aria-hidden="true">
        {menuNavItems.map((item, index) => {
          const config = menuPreviews[item.key]
          return (
            <div key={item.href} className={styles.preview} data-active={preview === index || undefined}>
              {config.image ? (
                <Image src={config.image} alt="" fill sizes="30vw" className={styles.previewImg} />
              ) : null}
              <Shape kind={config.shape} size={config.image ? '3.5rem' : '60%'} className={styles.previewShape} />
            </div>
          )
        })}
      </div>

      <div data-menu-fade className={styles.bottom}>
        <button
          type="button"
          className={styles.cta}
          onClick={() => requestClose(() => onNavigate('#contact'))}
        >
          {t.nav.startProject}
        </button>
        <div className={styles.meta}>
          <span>{t.nav.location}</span>
          <span>{t.nav.systemStatus}</span>
        </div>
        <div className={styles.socials}>
          <a href="https://github.com/feralarcon1995" target="_blank" rel="noopener noreferrer">
            GITHUB
          </a>
          <a href="https://www.linkedin.com/in/feralarcon1995/" target="_blank" rel="noopener noreferrer">
            LINKEDIN
          </a>
          <a href="https://x.com/medicenferpy" target="_blank" rel="noopener noreferrer">
            X
          </a>
        </div>
        <p className={styles.copy}>&copy;{year}_MEDICENFERPY</p>
      </div>
    </div>
  )
}
