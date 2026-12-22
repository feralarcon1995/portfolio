import { type RefObject, useEffect } from 'react'

/** Pure sizing rule: scale `base` so a text of `natural` width (measured at `base`) fills `available`. */
export function fitFontSize(base: number, natural: number, available: number, safety = 0.99): number | null {
  if (!(natural > 0) || !(available > 0)) return null
  return (base * available * safety) / natural
}

/** Content-box width: clientWidth minus horizontal padding (clientWidth alone includes padding). */
export function contentWidth(el: HTMLElement): number {
  const style = getComputedStyle(el)
  return el.clientWidth - (parseFloat(style.paddingLeft) || 0) - (parseFloat(style.paddingRight) || 0)
}

type Options = {
  /** Element whose width is measured (defaults to the text element). Use it when the text element is wider than one copy. */
  measure?: () => HTMLElement | null
  /** Fraction of the available width to fill (letter-spacing leaves a little ink beyond the box). */
  safety?: number
  /** Called after each successful fit. */
  onFit?: () => void
}

const BASE = 100

/**
 * Fits a single-line wordmark exactly to its container: measures at 100px against the container's content-box
 * width and re-fits (rAF-debounced) on resize, once web fonts are ready and on orientation changes.
 */
export function useFitText(boxRef: RefObject<HTMLElement | null>, textRef: RefObject<HTMLElement | null>, options: Options = {}) {
  const { measure, safety = 0.99, onFit } = options

  useEffect(() => {
    const box = boxRef.current
    const text = textRef.current
    if (!box || !text) return
    let frame = 0
    let disposed = false

    const run = () => {
      if (disposed) return
      text.style.fontSize = `${BASE}px`
      const natural = (measure?.() ?? text).scrollWidth
      const size = fitFontSize(BASE, natural, contentWidth(box), safety)
      if (size) {
        text.style.fontSize = `${size}px`
        onFit?.()
      }
    }
    const fit = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(run)
    }

    run()
    document.fonts?.ready.then(fit).catch(() => {})
    const observer = new ResizeObserver(fit)
    observer.observe(box)
    window.addEventListener('orientationchange', fit)
    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('orientationchange', fit)
    }
    // refs are stable; measure/onFit are read at call time via closure of the first render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}
