'use client'

import { useCallback, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Link from '@/components/LocaleLink/LocaleLink'
import RollLink from '@/components/motion/RollLink'
import Shape from '@/components/motion/Shape'
import { MQ } from '@/lib/motion/motion'
import { onPreloaderReveal } from '@/lib/motion/preloader-signal'
import { useGsap } from '@/lib/motion/use-gsap'
import { useT } from '@/i18n/client'
import LanguageSwitcher from './LanguageSwitcher'
import MobileMenu from './MobileMenu'
import { menuNavItems, useActiveHref, useNavigateTo } from './nav-items'
import styles from './navbar.module.scss'

export default function Navbar() {
  const t = useT()
  const headerRef = useRef<HTMLElement>(null)
  const burgerRef = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [clear, setClear] = useState(false)
  const activeHref = useActiveHref()
  const navigateTo = useNavigateTo()

  useGsap(headerRef, ({ gsap, ScrollTrigger, mm, scope }) => {
    mm.add(MQ.motion, () => {
      const bar = scope.querySelector<HTMLElement>('[data-nav-bar]')

      // Intro: the bar drops in once the preloader opens the window (or immediately if it never plays).
      let unsubscribe = () => {}
      let failsafe = 0
      if (bar) {
        gsap.set(bar, { yPercent: -100, opacity: 0 })
        // Chrome joins ~0.5s into the hero intro (which starts at the same reveal signal).
        const play = () =>
          gsap.to(bar, { yPercent: 0, opacity: 1, duration: 1, delay: 0.5, ease: 'expo.out', overwrite: true })
        failsafe = window.setTimeout(play, 3600)
        unsubscribe = onPreloaderReveal(play)
      }

      // Over the home hero the bar is clear (phones: the hero disc flies into the logo dot through it) and stays put
      // until the disc has landed. Elsewhere: hide on scroll down, show on scroll up.
      const sync = (y: number, direction: number) => {
        // Checked live: the navbar outlives client navigations between pages with and without a hero.
        const hasHero = !!document.querySelector('[data-hero]')
        setClear(hasHero && y < window.innerHeight * 0.7)
        setHidden(y > window.innerHeight * (hasHero ? 1 : 0.4) && direction === 1)
      }
      sync(window.scrollY, 0)
      const trigger = ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self) => sync(self.scroll(), self.direction),
      })

      return () => {
        unsubscribe()
        window.clearTimeout(failsafe)
        trigger.kill()
        if (bar) gsap.set(bar, { clearProps: 'transform,opacity' })
        setHidden(false)
        setClear(false)
      }
    })
  })

  const closeMenu = useCallback(() => {
    setOpen(false)
    burgerRef.current?.focus({ preventScroll: true })
  }, [])

  const onNavClick = (event: React.MouseEvent, href: string) => {
    event.preventDefault()
    navigateTo(href)
  }

  return (
    <>
      <header ref={headerRef} className={`${styles.header} ${hidden && !open ? styles.hidden : ''}`}>
        <nav
          data-nav-bar
          data-intro-chrome
          className={`${styles.bar} ${clear ? styles.barClear : ''}`}
          aria-label={t.nav.primary}
        >
          <Link href="/" className={styles.logo} aria-label={t.nav.home}>
            <Shape kind="circle" size="0.7em" className={styles.logoDot} />
            <span>MEDICENFERPY</span>
          </Link>

          <ul className={styles.links}>
            {menuNavItems.map((item, index) => (
              <li key={item.href} className={styles.linkItem}>
                <span className={styles.index} aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <RollLink
                  href={item.href}
                  current={activeHref === item.href}
                  className={`${styles.link} ${activeHref === item.href ? styles.linkActive : ''}`}
                  onClick={(event) => onNavClick(event, item.href)}
                >
                  {t.nav[item.key]}
                </RollLink>
              </li>
            ))}
          </ul>

          <div className={styles.right}>
            <LanguageSwitcher />
            <button
              ref={burgerRef}
              type="button"
              className={styles.burger}
              onClick={() => setOpen(true)}
              aria-expanded={open}
              aria-controls="site-menu"
              aria-label={t.nav.openMenu}
            >
              <span className={styles.burgerLabel}>{t.nav.menu}</span>
              <span className={styles.burgerLines} aria-hidden="true">
                <span />
                <span />
              </span>
            </button>
          </div>
        </nav>
      </header>
      {open &&
        createPortal(<MobileMenu onClosed={closeMenu} onNavigate={navigateTo} activeHref={activeHref} />, document.body)}
    </>
  )
}
