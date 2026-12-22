export type Rgb = [number, number, number]

const PAPER: Rgb = [242, 229, 191]
export const ACCENT_FALLBACK = '#C8291D'

export function parseColor(input: string): Rgb | null {
  const value = input.trim()
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(value)
  if (hex) {
    let digits = hex[1]
    if (digits.length === 3) digits = digits.replace(/./g, (c) => c + c)
    return [0, 2, 4].map((i) => parseInt(digits.slice(i, i + 2), 16)) as Rgb
  }
  const rgb = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i.exec(value)
  if (rgb) return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])]
  return null
}

function luminance([r, g, b]: Rgb): number {
  const [lr, lg, lb] = [r, g, b].map((channel) => {
    const c = channel / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb
}

export function contrastRatio(a: Rgb, b: Rgb): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

/** Project brand color for decorative accents (rules, dots, large numerals); red when it would vanish on cream (< 3:1). */
export function pickAccent(primary: string): string {
  const rgb = parseColor(primary)
  if (!rgb || contrastRatio(rgb, PAPER) < 3) return ACCENT_FALLBACK
  return primary
}
