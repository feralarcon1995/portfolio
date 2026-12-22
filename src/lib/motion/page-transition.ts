import { getLenis, prefersReducedMotion, scheduleRefresh } from './motion'

/** Contract the overlay component implements (covers the screen, then uncovers it). */
export type TransitionController = {
  cover: () => Promise<void>
  reveal: () => Promise<void>
}

type Phase = 'idle' | 'covering' | 'covered' | 'revealing'

const FAILSAFE_MS = 4500

let controller: TransitionController | null = null
let phase: Phase = 'idle'
let pendingHash = ''
let failsafe: number | undefined

export function registerTransitionController(next: TransitionController | null): void {
  controller = next
}

export function isTransitioning(): boolean {
  return phase !== 'idle'
}

/** True when a click on an in-app link should play the overlay (no modifiers, same origin, different page). */
export function shouldIntercept(
  event: { button: number; metaKey: boolean; ctrlKey: boolean; shiftKey: boolean; altKey: boolean; defaultPrevented: boolean },
  href: string,
  options: { target?: string; download?: unknown } = {},
): boolean {
  if (typeof window === 'undefined' || !controller || phase !== 'idle') return false
  if (event.defaultPrevented || event.button !== 0) return false
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false
  if (options.download != null || (options.target && options.target !== '_self')) return false
  if (prefersReducedMotion()) return false
  let url: URL
  try {
    url = new URL(href, window.location.href)
  } catch {
    return false
  }
  if (url.origin !== window.location.origin) return false
  // Same document (hash-only or identical URL): let the browser / Lenis handle it.
  return url.pathname !== window.location.pathname
}

function scrollToTarget(hash: string): void {
  const lenis = getLenis()
  const target = hash.length > 1 ? document.querySelector<HTMLElement>(hash) : null
  if (target) {
    const spacer = target.parentElement?.classList.contains('pin-spacer') ? target.parentElement : target
    if (lenis) lenis.scrollTo(spacer, { offset: 0, immediate: true, force: true })
    else spacer.scrollIntoView({ behavior: 'auto' })
    return
  }
  window.scrollTo(0, 0)
  lenis?.scrollTo(0, { immediate: true, force: true })
}

/**
 * Covers the screen, runs `go` (the actual navigation) and waits for the new route to call
 * `notifyRouteReady`. Returns false when the transition cannot run (caller should navigate normally).
 */
export function runTransition(go: () => void, options: { hash?: string } = {}): boolean {
  if (!controller || phase !== 'idle' || prefersReducedMotion()) return false
  phase = 'covering'
  pendingHash = options.hash ?? ''
  const active = controller
  active
    .cover()
    .then(() => {
      phase = 'covered'
      go()
      // If the destination never mounts (error, same route) do not leave the screen covered.
      failsafe = window.setTimeout(notifyRouteReady, FAILSAFE_MS)
    })
    .catch(() => {
      phase = 'idle'
      go()
    })
  return true
}

/** Called by the route template when a new page mounts: reset scroll, refresh triggers, uncover. */
export function notifyRouteReady(): void {
  if (phase !== 'covered' || !controller) return
  window.clearTimeout(failsafe)
  phase = 'revealing'
  const hash = pendingHash || window.location.hash
  pendingHash = ''
  scrollToTarget(hash)
  scheduleRefresh(60)
  // One frame so the new page can set its initial animation states before it is uncovered.
  window.setTimeout(() => {
    controller
      ?.reveal()
      .catch(() => {})
      .finally(() => {
        phase = 'idle'
        scheduleRefresh(0)
      })
  }, 120)
}
