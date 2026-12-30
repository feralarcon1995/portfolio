import { act, cleanup, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useActiveSection } from './useActiveSection'

vi.mock('@/i18n/client', () => ({ useLocale: () => 'es' }))

function scrollTo(y: number) {
  Object.defineProperty(window, 'scrollY', { value: y, configurable: true })
  window.dispatchEvent(new Event('scroll'))
}

describe('useActiveSection', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    document.body.innerHTML = '<section id="about"></section>'
    const about = document.getElementById('about')!
    Object.defineProperty(about, 'offsetTop', { value: 1000 })
    Object.defineProperty(about, 'clientHeight', { value: 5000 })
  })

  afterEach(() => {
    cleanup()
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('writes the URL once per section however many scroll events fire', () => {
    renderHook(() => useActiveSection())
    act(() => vi.advanceTimersByTime(300))
    const replace = vi.spyOn(window.history, 'replaceState')

    act(() => {
      for (let i = 0; i < 300; i++) {
        scrollTo(1000 + i * 10)
        vi.advanceTimersByTime(16)
      }
      vi.advanceTimersByTime(300)
    })
    expect(window.location.hash).toBe('#about')
    expect(replace).toHaveBeenCalledTimes(1)

    act(() => {
      scrollTo(4100)
      vi.advanceTimersByTime(300)
    })
    expect(replace).toHaveBeenCalledTimes(1)
  })

  it('drops a pending write when unmounted', () => {
    const { unmount } = renderHook(() => useActiveSection())
    act(() => vi.advanceTimersByTime(300))
    const replace = vi.spyOn(window.history, 'replaceState')
    act(() => scrollTo(1500))
    unmount()
    vi.advanceTimersByTime(300)
    expect(replace).not.toHaveBeenCalled()
  })
})
