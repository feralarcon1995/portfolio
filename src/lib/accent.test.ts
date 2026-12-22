import { describe, expect, it } from 'vitest'
import { contrastRatio, parseColor, pickAccent } from './accent'

describe('parseColor', () => {
  it('parses hex, rgb and rgba', () => {
    expect(parseColor('#2f79ff')).toEqual([47, 121, 255])
    expect(parseColor('#fff')).toEqual([255, 255, 255])
    expect(parseColor('rgb(99, 102, 241)')).toEqual([99, 102, 241])
    expect(parseColor('rgba(255, 93, 209, 1)')).toEqual([255, 93, 209])
  })

  it('returns null for unsupported input', () => {
    expect(parseColor('hotpink')).toBeNull()
  })
})

describe('contrastRatio', () => {
  it('is 21 for black on white and symmetric', () => {
    expect(contrastRatio([0, 0, 0], [255, 255, 255])).toBeCloseTo(21, 0)
    expect(contrastRatio([255, 255, 255], [0, 0, 0])).toBeCloseTo(21, 0)
  })
})

describe('pickAccent', () => {
  it('keeps a color with enough contrast against the paper', () => {
    expect(pickAccent('#2f79ff')).toBe('#2f79ff')
  })

  it('falls back to red for colors that vanish on cream', () => {
    expect(pickAccent('rgba(251, 255, 0, 1)')).toBe('#C8291D')
    expect(pickAccent('nonsense')).toBe('#C8291D')
  })
})
