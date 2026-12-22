import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { registerTransitionController, runTransition, shouldIntercept } from './page-transition'

const click = { button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false, defaultPrevented: false }

beforeEach(() => {
  window.matchMedia = vi.fn().mockReturnValue({ matches: false }) as unknown as typeof window.matchMedia
  registerTransitionController({ cover: () => Promise.resolve(), reveal: () => Promise.resolve() })
})

afterEach(() => registerTransitionController(null))

describe('shouldIntercept', () => {
  it('intercepts plain clicks to another in-app page', () => {
    expect(shouldIntercept(click, '/projects/gastando')).toBe(true)
  })

  it('ignores modifier clicks, new tabs, same-page hashes and other origins', () => {
    expect(shouldIntercept({ ...click, metaKey: true }, '/projects/gastando')).toBe(false)
    expect(shouldIntercept({ ...click, button: 1 }, '/projects/gastando')).toBe(false)
    expect(shouldIntercept(click, '/projects/gastando', { target: '_blank' })).toBe(false)
    expect(shouldIntercept(click, `${window.location.pathname}#about`)).toBe(false)
    expect(shouldIntercept(click, 'https://example.com/')).toBe(false)
  })

  it('does nothing without a controller or under reduced motion', () => {
    registerTransitionController(null)
    expect(shouldIntercept(click, '/projects/gastando')).toBe(false)
    registerTransitionController({ cover: () => Promise.resolve(), reveal: () => Promise.resolve() })
    window.matchMedia = vi.fn().mockReturnValue({ matches: true }) as unknown as typeof window.matchMedia
    expect(shouldIntercept(click, '/projects/gastando')).toBe(false)
    expect(runTransition(() => {})).toBe(false)
  })
})
