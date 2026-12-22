import { expect, test } from '@playwright/test';
import { waitPreloaderGone } from './helpers';

const CASES = [
  { path: '/foo', lang: 'en', title: 'This page took the wrong turn.', back: /back home/i, home: /^\/$/ },
  { path: '/es/no-existe', lang: 'es', title: 'Esta página se fue por otro camino.', back: /volver al inicio/i, home: /^\/es\/?$/ },
  { path: '/projects/zzz', lang: 'en', title: 'This page took the wrong turn.', back: /back home/i, home: /^\/$/ },
  { path: '/es/projects/zzz', lang: 'es', title: 'Esta página se fue por otro camino.', back: /volver al inicio/i, home: /^\/es\/?$/ },
];

for (const c of CASES) {
  test(`404: ${c.path} is a branded ${c.lang} 404 and "back home" works`, async ({ page }) => {
    const response = await page.goto(c.path, { waitUntil: 'load' });
    expect(response?.status()).toBe(404);
    await waitPreloaderGone(page);

    await expect(page.locator('html')).toHaveAttribute('lang', c.lang);
    await expect(page.locator('main h1').first()).toContainText(c.title);
    await expect(page.locator('[data-not-found]')).toBeVisible();
    await expect(page.locator('meta[name="robots"][content*="noindex"]').first()).toBeAttached();

    const o = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
    expect(o.sw, 'horizontal overflow').toBeLessThanOrEqual(o.iw);

    // Digits rose from their masks.
    await page.waitForTimeout(2200);
    const risen = await page.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLElement>('[data-nf-glyph]')).every((el) => {
        const t = getComputedStyle(el).transform;
        return t === 'none' || Math.abs(new DOMMatrixReadOnly(t).m42) < 1;
      }),
    );
    expect(risen, '404 glyphs risen').toBe(true);

    await page.locator('[data-not-found]').getByRole('link', { name: c.back }).click();
    await page.waitForURL((u) => c.home.test(u.pathname), { timeout: 15_000 });
    await expect(page.locator('#hero')).toBeVisible({ timeout: 15_000 });
  });
}
