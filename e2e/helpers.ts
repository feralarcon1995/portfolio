import type { Page } from '@playwright/test';

/** Next/React dev-time console replays (format string "%c%d font-size:0;color:transparent"): not app errors. */
const NOISE = [/font-size:0;color:transparent/];

export function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    const text = m.text();
    if (NOISE.some((re) => re.test(text))) return;
    errors.push(`console: ${text}`);
  });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  return errors;
}

export async function waitPreloaderGone(page: Page): Promise<void> {
  await page.waitForFunction(() => !document.querySelector('[data-preloader]'), null, { timeout: 15_000 });
}

/** Scrolls the whole document in viewport-sized steps so every ScrollTrigger fires, then returns to the top. */
export async function scrollThrough(page: Page): Promise<void> {
  const height = await page.evaluate(() => window.innerHeight);
  for (let guard = 0; guard < 80; guard++) {
    const done = await page.evaluate((step) => {
      window.scrollBy(0, step);
      return window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    }, Math.round(height * 0.7));
    await page.waitForTimeout(140);
    if (done) break;
  }
  await page.waitForTimeout(1500);
}

export async function scrollToTop(page: Page): Promise<void> {
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
}

/** Opens a route and waits until the intro is over. */
export async function openSettled(page: Page, route: string): Promise<void> {
  await page.goto(route, { waitUntil: 'load' });
  await waitPreloaderGone(page);
  await page.waitForTimeout(1200);
}

type Rgb = [number, number, number, number];

export function parseColor(value: string): Rgb {
  const m = value.match(/rgba?\(([^)]+)\)/) ?? value.match(/color\(srgb ([^)]+)\)/);
  if (!m) throw new Error(`Unsupported color: ${value}`);
  const raw = m[1].replace('/', ' ').split(/[\s,]+/).filter(Boolean).map(Number);
  const scale = value.startsWith('color(') ? 255 : 1;
  const [r, g, b, a = 1] = raw;
  return [r * scale, g * scale, b * scale, a];
}

export function over(top: Rgb, bottom: Rgb): Rgb {
  const a = top[3] + bottom[3] * (1 - top[3]);
  const mix = (i: number) => (top[i] * top[3] + bottom[i] * bottom[3] * (1 - top[3])) / (a || 1);
  return [mix(0), mix(1), mix(2), a];
}

function luminance([r, g, b]: Rgb): number {
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

export function contrast(a: Rgb, b: Rgb): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
