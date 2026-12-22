'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useLocale } from '@/i18n/client'
import { localizePath, stripLocalePrefix } from '@/lib/i18n/locale'
import { getLenis } from '@/lib/motion/motion'
import { runTransition } from '@/lib/motion/page-transition'

export type NavItem = { key: 'about' | 'journal' | 'work' | 'contact'; href: string }

export const menuNavItems: NavItem[] = [
  { key: 'about', href: '#about' },
  { key: 'journal', href: '#experiencie' },
  { key: 'work', href: '#projects' },
  { key: 'contact', href: '#contact' },
]

/** Hover preview shown beside the full-screen menu: an optional picture plus a geometric shape. */
export const menuPreviews: Record<NavItem['key'], { image?: string; shape: 'circle' | 'half-circle' | 'plus' | 'ring' }> = {
  about: { image: '/images/me.png', shape: 'circle' },
  journal: { image: '/images/company_logo/comafi.webp', shape: 'half-circle' },
  work: { image: '/images/projects/gasto-1.png', shape: 'plus' },
  contact: { shape: 'ring' },
}

/** Scrolls to a hash target (Lenis when active, native otherwise). */
function goHash(hash: string): void {
  const el = document.querySelector<HTMLElement>(hash)
  if (!el) return
  const spacer = el.parentElement?.classList.contains('pin-spacer') ? el.parentElement : el
  const lenis = getLenis()
  if (lenis) lenis.scrollTo(spacer, { offset: 0 })
  else spacer.scrollIntoView({ behavior: window.innerWidth < 768 ? 'auto' : 'smooth' })
}

/** Hash links scroll on the home page; from any other page they route home first. */
export function useNavigateTo(): (path: string) => void {
  const router = useRouter()
  const locale = useLocale()

  return useCallback(
    (path: string) => {
      if (typeof window === 'undefined') return
      const isHome = stripLocalePrefix(window.location.pathname) === '/'

      if (path.startsWith('#')) {
        if (isHome) {
          goHash(path)
          return
        }
        // The transition scrolls to the hash once home has mounted; without it, wait for the route manually.
        const home = localizePath('/', locale)
        if (runTransition(() => router.push(home), { hash: path })) return
        // App Router `push` is not a promise: give the home route time to mount, then scroll.
        router.push(home)
        window.setTimeout(() => goHash(path), 500)
        return
      }

      const target = localizePath(path, locale)
      if (!runTransition(() => router.push(target))) router.push(target)
    },
    [router, locale],
  )
}

/** Which nav hash matches the current scroll position (same rules as the legacy menu). */
export function useActiveHref(): string {
  const [activeHref, setActiveHref] = useState<string>(menuNavItems[0]?.href ?? '#about')

  useEffect(() => {
    let rafId = 0

    const compute = () => {
      const y = window.scrollY + 140
      const items = menuNavItems
        .map((item) => {
          const el = document.getElementById(item.href.replace(/^#/, ''))
          return el ? { href: item.href, offsetTop: el.offsetTop } : null
        })
        .filter(Boolean) as Array<{ href: string; offsetTop: number }>

      if (items.length === 0) {
        const isProjectPage = stripLocalePrefix(window.location.pathname).startsWith('/projects/')
        setActiveHref(isProjectPage ? '#projects' : '#about')
        return
      }

      let current = items[0].href
      for (const item of items) {
        if (item.offsetTop <= y) current = item.href
      }
      setActiveHref(current)
    }

    const onScroll = () => {
      if (rafId) return
      rafId = window.requestAnimationFrame(() => {
        rafId = 0
        compute()
      })
    }

    compute()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (rafId) window.cancelAnimationFrame(rafId)
    }
  }, [])

  return activeHref
}
