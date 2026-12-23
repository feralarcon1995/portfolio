import { expect, test, type Page } from '@playwright/test';
import {
  collectErrors,
  contrast,
  openSettled,
  over,
  parseColor,
  scrollThrough,
  scrollToTop,
  waitPreloaderGone,
} from './helpers';

const ROUTES = ['/', '/es', '/projects/gastando', '/journal/banco-comafi', '/es/projects/gastando', '/es/journal/banco-comafi'];

/** A masked word is "risen" when its translateY is back to 0 (GSAP initial state reverted). */
async function assertSplitWordsRisen(page: Page, scope = 'main') {
  const stuck = await page.evaluate((root) =>
    Array.from(document.querySelectorAll<HTMLElement>(`${root} [data-split-word]`))
      .filter((el) => {
        const t = getComputedStyle(el).transform;
        if (t === 'none') return false;
        const ty = new DOMMatrixReadOnly(t).m42;
        return Math.abs(ty) > 1;
      })
      .map((el) => el.textContent?.trim()),
  scope);
  expect(stuck, 'split words still translated').toEqual([]);
}

async function assertNoStuckHiddenState(page: Page) {
  const stuck = await page.evaluate(() =>
    Array.from(document.querySelectorAll<HTMLElement>('main *'))
      .filter((el) => {
        if (el.closest('[aria-hidden="true"]') && !el.closest('[data-split-word]')) return false;
        if (el.closest('[data-contact-confirm]') || el.closest('[data-flight]')) return false;
        // Faded out on purpose by the scrubbed hero pin once scrolled past.
        if (el.closest('[data-hero-out], [data-hero-badge-out]')) return false;
        const inline = el.style.opacity;
        return inline !== '' && Number(inline) < 0.05 && el.textContent?.trim();
      })
      .map((el) => `${el.tagName}.${el.className}`.slice(0, 80)),
  );
  expect(stuck, 'elements stuck at opacity 0').toEqual([]);
}

test.describe('pages render and animate to their final state', () => {
  for (const route of ROUTES) {
    test(`${route}: no errors, content revealed, no horizontal overflow`, async ({ page }) => {
      const errors = collectErrors(page);
      await openSettled(page, route);
      await scrollThrough(page);

      const overflow = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
      expect(overflow.sw, 'horizontal overflow').toBeLessThanOrEqual(overflow.iw);

      await assertSplitWordsRisen(page);
      await assertNoStuckHiddenState(page);

      await scrollToTop(page);
      const h1 = page.locator('main h1').first();
      await expect(h1).toBeVisible();
      await h1.scrollIntoViewIfNeeded();
      const box = await h1.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.height).toBeGreaterThan(20);
      const opacity = await h1.evaluate((el) => {
        let o = 1;
        for (let n: Element | null = el; n; n = n.parentElement) o *= Number(getComputedStyle(n).opacity);
        return o;
      });
      expect(opacity).toBeGreaterThan(0.9);

      expect(errors).toEqual([]);
    });
  }
});

/** Clicks the middle of an element with the real mouse (the click must land on whatever covers it, e.g. a stretched link). */
async function clickCenter(page: Page, selector: string) {
  const target = page.locator(selector).first();
  await target.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1200);
  const box = await target.boundingBox();
  expect(box, `${selector} has a box`).not.toBeNull();
  await page.mouse.click(box!.x + box!.width / 2, box!.y + box!.height / 2);
}

test('clicking empty card area navigates (page transition) and the project h1 becomes visible', async ({ page }) => {
  const errors = collectErrors(page);
  await openSettled(page, '/');
  // The meta line (index / year) is plain text inside the card, not a link of its own.
  const texts = page.locator('#projects [data-project-card] [data-card-text]');
  await texts.first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(1800);
  // The pinned track moves cards sideways: click the first meta line that is actually on screen.
  const spot = await texts.evaluateAll((els) =>
    els
      .map((e) => e.getBoundingClientRect())
      .map((r) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2, ok: r.x >= 8 && r.right <= innerWidth - 8 && r.y >= 90 && r.bottom <= innerHeight - 8 }))
      .find((p) => p.ok),
  );
  expect(spot, 'a card text is on screen').toBeTruthy();
  await page.mouse.click(spot!.x, spot!.y);
  await page.waitForURL(/\/projects\//, { timeout: 15_000 });
  const h1 = page.locator('main h1').first();
  await expect(h1).toBeVisible({ timeout: 10_000 });
  await page.waitForTimeout(2500);
  await expect(page.getByText("This page couldn’t load")).toHaveCount(0);
  await assertSplitWordsRisen(page, 'main h1');
  expect(errors).toEqual([]);
});

test('clicking empty journal row area (next to the date) opens the entry', async ({ page }) => {
  const errors = collectErrors(page);
  await openSettled(page, '/');
  await clickCenter(page, '#experiencie [data-journal-row] [class*="date"]');
  await page.waitForURL(/\/journal\//, { timeout: 15_000 });
  await expect(page.locator('main h1').first()).toBeVisible({ timeout: 10_000 });
  await page.waitForTimeout(2000);
  await expect(page.getByText("This page couldn’t load")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('journal rows are real links and details are reachable without clicking', async ({ page }) => {
  await openSettled(page, '/');
  const rows = page.locator('#experiencie [data-journal-row]');
  const count = await rows.count();
  expect(count).toBeGreaterThan(0);
  for (let i = 0; i < count; i++) {
    await expect(rows.nth(i).locator('a[href*="/journal/"]')).toHaveCount(1);
    await expect(rows.nth(i).locator('p', { hasText: /\w+(\s+\w+){6,}/ }).first()).toBeAttached();
  }
});

test('work entries navigate from the home journal', async ({ page }) => {
  const errors = collectErrors(page);
  await openSettled(page, '/journal/banco-comafi');
  await expect(page.locator('main h1').first()).toBeVisible();
  await page.locator('a[href="/#experiencie"]').first().click({ force: true });
  await page.waitForURL((u) => u.pathname === '/', { timeout: 15_000 });
  await page.waitForTimeout(2500);
  await expect(page.getByText("This page couldn’t load")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('preloader "Ferpy" letters start hidden in their masks (never static before the rise)', async ({ page }) => {
  await page.goto('/', { waitUntil: 'commit' });
  await page.waitForSelector('[data-pl-letter]', { state: 'attached' });

  // First paint, before GSAP/fonts are ready: every letter must already be pushed below its mask.
  const offsets = await page.evaluate(() =>
    Array.from(document.querySelectorAll<HTMLElement>('[data-pl-letter]')).map((el) => {
      const m = new DOMMatrixReadOnly(getComputedStyle(el).transform);
      return m.m42 / Math.max(1, el.offsetHeight);
    }),
  );
  expect(offsets.length).toBeGreaterThan(0);
  for (const ratio of offsets) expect(ratio).toBeGreaterThan(0.5);
});

test('preloader fully covers the viewport until the reveal starts', async ({ page }) => {
  await page.goto('/', { waitUntil: 'commit' });
  await page.waitForSelector('[data-preloader]');
  await page.waitForTimeout(300);

  const state = await page.evaluate(() => {
    const root = document.querySelector<HTMLElement>('[data-preloader]')!;
    const rect = root.getBoundingClientRect();
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    return {
      covers: rect.width >= window.innerWidth && rect.height >= window.innerHeight,
      text: root.textContent ?? '',
      topAtCenter: !!document.elementFromPoint(cx, cy)?.closest('[data-preloader]'),
    };
  });
  expect(state.covers).toBe(true);
  expect(state.topAtCenter).toBe(true);
  expect(state.text, 'no counter in the intro').not.toMatch(/%/);

  // Pixel check: the ring interior (viewport center) must be paper cream, not page content.
  const png = (await page.screenshot()).toString('base64');
  const rgb = await page.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(img, 0, 0);
    const out: number[][] = [];
    for (const [fx, fy] of [[0.06, 0.3], [0.94, 0.3], [0.06, 0.7], [0.94, 0.7], [0.5, 0.06], [0.5, 0.95]]) {
      out.push(Array.from(ctx.getImageData(Math.floor(img.width * fx), Math.floor(img.height * fy), 1, 1).data));
    }
    return out;
  }, png);
  for (const [r, g, b] of rgb) {
    // #F2E5BF = 242,229,191 (the ring/plus strokes may tint a sample slightly)
    expect(Math.abs(r - 242) + Math.abs(g - 229) + Math.abs(b - 191)).toBeLessThan(40);
  }

  await page.waitForFunction(() => !document.querySelector('[data-preloader]'), null, { timeout: 2500 - 300 });
});

test('contact section has a readable contrast hierarchy', async ({ page }) => {
  await openSettled(page, '/');
  const contact = page.locator('#contact');
  await contact.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);

  const data = await contact.evaluate((section) => {
    const css = (el: Element, prop: string, pseudo?: string) => getComputedStyle(el, pseudo).getPropertyValue(prop);
    // <PageBackground /> paints the body and sections go transparent: resolve the effective surface.
    const own = css(section, 'background-color');
    const surface = /rgba\(.*,\s*0\)$/.test(own) || own === 'transparent' ? css(document.body, 'background-color') : own;
    const form = section.querySelector('form')!;
    const pick = (el: Element) => ({ color: css(el, 'color'), bg: css(el, 'background-color') });
    return {
      surface,
      formBg: css(form, 'background-color'),
      labels: Array.from(section.querySelectorAll('label')).map((el) => pick(el)),
      fields: Array.from(section.querySelectorAll('input[name="name"], input[name="email"], textarea')).map((el) => ({
        ...pick(el),
        placeholder: css(el, 'color', '::placeholder'),
        borderWidth: parseFloat(css(el, 'border-top-width')),
        borderColor: css(el, 'border-top-color'),
        borderStyle: css(el, 'border-top-style'),
        height: el.getBoundingClientRect().height,
      })),
      submit: (() => {
        const el = section.querySelector<HTMLElement>('button[type="submit"]')!;
        return { ...pick(el), borderWidth: parseFloat(css(el, 'border-top-width')), height: el.getBoundingClientRect().height };
      })(),
      title: pick(section.querySelector('h2')!),
    };
  });

  const surface = parseColor(data.surface);
  expect(surface[3], 'contact surface must be opaque').toBe(1);
  const panel = over(parseColor(data.formBg), surface);

  expect(data.labels.length).toBe(3);
  for (const l of data.labels) expect(contrast(parseColor(l.color), panel)).toBeGreaterThanOrEqual(4.5);

  expect(data.fields.length).toBe(3);
  for (const f of data.fields) {
    const fieldBg = over(parseColor(f.bg), panel);
    expect(f.borderWidth).toBeGreaterThanOrEqual(1);
    expect(f.borderStyle).not.toBe('none');
    // WCAG 1.4.11: control boundary >= 3:1 against its surroundings.
    expect(contrast(over(parseColor(f.borderColor), panel), panel)).toBeGreaterThanOrEqual(3);
    expect(contrast(parseColor(f.color), fieldBg)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(over(parseColor(f.placeholder), fieldBg), fieldBg)).toBeGreaterThanOrEqual(4.5);
    expect(f.height).toBeGreaterThanOrEqual(44);
  }

  const submitBg = over(parseColor(data.submit.bg), panel);
  expect(contrast(parseColor(data.submit.color), submitBg)).toBeGreaterThanOrEqual(4.5);
  expect(contrast(submitBg, panel), 'submit must stand out from the form panel').toBeGreaterThanOrEqual(3);
  expect(data.submit.height).toBeGreaterThanOrEqual(44);

  // Title is filled or outlined in cream on the opaque surface (never red-on-red).
  expect(contrast(parseColor(data.title.color), surface)).toBeGreaterThanOrEqual(4.5);
});

test('language switch navigates between en and es', async ({ page }) => {
  const errors = collectErrors(page);
  await openSettled(page, '/');
  const toEs = page.locator('a[lang="es"]').first();
  if (!(await toEs.isVisible())) {
    await page.getByRole('button', { name: /menu/i }).first().click();
    await page.locator('#site-menu a[lang="es"]').click();
  } else {
    await toEs.click();
  }
  await page.waitForURL(/\/es(\/|$|#)/, { timeout: 15_000 });
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  expect(errors).toEqual([]);
});

test('mobile menu opens and closes, touch targets are large enough', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobile only');
  await openSettled(page, '/');
  const burger = page.locator('button[aria-controls="site-menu"]');
  await expect(burger).toBeVisible();
  const burgerBox = await burger.boundingBox();
  expect(burgerBox!.height).toBeGreaterThanOrEqual(44);
  expect(burgerBox!.width).toBeGreaterThanOrEqual(44);

  await burger.click();
  const menu = page.locator('#site-menu');
  await expect(menu).toBeVisible();
  await page.waitForTimeout(1500);

  const small = await menu.evaluate((root) =>
    Array.from(root.querySelectorAll<HTMLElement>('a, button'))
      .filter((el) => el.offsetParent !== null || getComputedStyle(el).position === 'fixed')
      .map((el) => ({ label: (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 20), h: el.getBoundingClientRect().height, w: el.getBoundingClientRect().width }))
      .filter((r) => r.h > 0 && (r.h < 44 || r.w < 44)),
  );
  expect(small, 'touch targets under 44px').toEqual([]);

  await menu.getByRole('button', { name: /close|cerrar/i }).click();
  await expect(menu).toHaveCount(0, { timeout: 5000 });
});

test('no horizontal overflow right after the intro (above the fold)', async ({ page }) => {
  await openSettled(page, '/');
  const o = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
  expect(o.sw).toBeLessThanOrEqual(o.iw);
});

test('footer wordmark stays inside the viewport and fills its container', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'sweeps its own viewport sizes');
  await openSettled(page, '/');
  for (const width of [360, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(500);
    await scrollToTop(page);
    await page.waitForTimeout(400);
    const result = await page.evaluate(() => {
      const measure = (box: Element | null, text: Element | null) => {
        if (!box || !text) return null;
        const b = box.getBoundingClientRect();
        const style = getComputedStyle(box);
        const inner = b.width - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
        // The visible ink spans the first copy of the text.
        const t = text.getBoundingClientRect();
        return { left: t.left, right: t.right, fill: t.width / inner, boxRight: b.right };
      };
      return {
        footer: measure(document.querySelector('[data-footer-wordmark]'), document.querySelector('[data-footer-text]')),
        iw: window.innerWidth,
      };
    });
    for (const key of ['footer'] as const) {
      const m = result[key];
      expect(m, `${key} wordmark present @${width}`).not.toBeNull();
      expect(m!.left, `${key} left @${width}`).toBeGreaterThanOrEqual(-1);
      expect(m!.right, `${key} right @${width}`).toBeLessThanOrEqual(result.iw + 1);
      expect(m!.fill, `${key} fill @${width}`).toBeGreaterThanOrEqual(0.9);
    }
  }
});

test('exactly one pointer label: hovering a card then scrolling a new card under a still pointer', async ({ page, isMobile }) => {
  test.skip(isMobile, 'fine pointer only');
  await openSettled(page, '/');
  const cards = page.locator('#projects [data-project-card]');
  await cards.first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  expect(await page.locator('.fx-tilt-label').count()).toBe(0);
  const box = await cards.first().locator('a').first().boundingBox();
  await page.mouse.move(box!.x + box!.width / 2, box!.y + 120, { steps: 6 });
  await page.waitForTimeout(500);
  const label = page.locator('[data-cursor-label]:not(a):not(div[data-cursor])');
  await expect(label).toHaveCount(1);
  await expect(label).toHaveText(/view|ver/i);
  // Scroll the pinned track: cards move under the still pointer.
  await page.evaluate(() => window.scrollBy(0, 700));
  await page.waitForTimeout(1500);
  expect(await page.locator('.fx-tilt-label').count()).toBe(0);
  const visible = await page.evaluate(() => {
    const el = document.elementFromPoint(window.innerWidth / 2, 0) as Element | null;
    void el;
    return document.querySelectorAll('[data-cursor-label]:not(a):not(div[data-cursor])').length;
  });
  expect(visible).toBe(1);
});

/** Replaces Cloudflare's script with a stub that immediately "solves" the challenge (no network, no real checks). */
async function stubTurnstile(page: Page) {
  await page.route('**/challenges.cloudflare.com/**', async (route) => {
    const url = new URL(route.request().url());
    const onload = url.searchParams.get('onload');
    await route.fulfill({
      contentType: 'application/javascript',
      body: `window.turnstile={render:function(el,o){setTimeout(function(){o.callback&&o.callback('test-token')},30);return 'w1'},reset:function(){},remove:function(){},getResponse:function(){return 'test-token'},isExpired:function(){return false},execute:function(){}};${onload ? `window['${onload}']&&window['${onload}']();` : ''}`,
    });
  });
}

async function fillContact(page: Page) {
  const contact = page.locator('#contact');
  await contact.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1200);
  await contact.locator('input[name="name"]').fill('QA Bot');
  await contact.locator('input[name="email"]').fill('qa@example.com');
  await contact.locator('textarea[name="message"]').fill('Automated end-to-end message, never delivered.');
}

test('contact: success sequence ends with "Message sent" visible (mocked API)', async ({ page }) => {
  await stubTurnstile(page);
  let posted = 0;
  await page.route('**/api/contact', async (route) => {
    posted++;
    await new Promise((r) => setTimeout(r, 600));
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true }) });
  });
  await openSettled(page, '/');
  await fillContact(page);
  await page.locator('#contact button[type="submit"]').click();
  // Sending: the button is a circle (<= 4rem wide) and the fields are locked.
  await expect(page.locator('#contact [data-sending]')).toHaveCount(1);
  await page.waitForTimeout(450);
  const width = await page.locator('#contact button[type="submit"]').evaluate((el) => el.getBoundingClientRect().width);
  expect(width).toBeLessThan(80);
  await expect(page.locator('#contact input[name="name"]')).toHaveAttribute('readonly', '');
  // Success.
  await expect(page.locator('#contact [data-contact-confirm]')).toBeVisible({ timeout: 10_000 });
  await expect(page.locator('#contact [data-contact-confirm] [data-confirm-word]').first()).toBeVisible({ timeout: 10_000 });
  await page.waitForTimeout(3500);
  const title = page.locator('#contact [data-contact-confirm]').getByText(/message sent|mensaje enviado|sent/i).first();
  await expect(title).toBeAttached();
  const words = await page.locator('#contact [data-confirm-word]').evaluateAll((els) =>
    els.map((el) => new DOMMatrixReadOnly(getComputedStyle(el).transform === 'none' ? undefined : getComputedStyle(el).transform).m42),
  );
  expect(words.every((y) => Math.abs(y) < 1), 'confirmation words risen').toBe(true);
  expect(posted).toBe(1);
});

test('contact: API failure shows an accessible inline message with the email (mocked API)', async ({ page }) => {
  await stubTurnstile(page);
  await page.route('**/api/contact', (route) =>
    route.fulfill({ status: 429, contentType: 'application/json', body: JSON.stringify({ ok: false, error: 'rate_limited' }) }),
  );
  await openSettled(page, '/');
  await fillContact(page);
  await page.locator('#contact button[type="submit"]').click();
  const alert = page.locator('#contact [role="alert"]');
  await expect(alert).toBeVisible({ timeout: 10_000 });
  await expect(alert).toContainText('feralarcon1995@gmail.com');
  // The form stays usable (not in the sent state) so the visitor can retry.
  await expect(page.locator('#contact [data-sent]')).toHaveCount(0);
  await expect(page.locator('#contact button[type="submit"]')).toBeEnabled();
});

test('hero: greeting + two-line title, no availability text, no overflow, CTA scrolls to contact', async ({ page }) => {
  const errors = collectErrors(page);
  await openSettled(page, '/');
  const title = page.locator('#hero h1');
  await expect(title).toBeVisible();
  const text = (await page.locator('#hero').innerText()).toLowerCase();
  expect(text).not.toMatch(/available for new projects|disponible para proyectos/);
  expect(text).toContain('hi, they call me ferpy');
  const o = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
  expect(o.sw).toBeLessThanOrEqual(o.iw);
  // Each headline line fills the container width and stays inside the viewport.
  const fills = await page.evaluate(() => {
    const container = document.querySelector('#hero h1')!.getBoundingClientRect();
    return Array.from(document.querySelectorAll<HTMLElement>('#hero h1 [data-hero-line] > span')).map((el) => {
      const r = el.getBoundingClientRect();
      return { left: r.left, right: r.right, fill: r.width / container.width };
    });
  });
  expect(fills).toHaveLength(2);
  for (const f of fills) {
    expect(f.left).toBeGreaterThanOrEqual(-1);
    expect(f.right).toBeLessThanOrEqual(page.viewportSize()!.width + 1);
    expect(f.fill).toBeGreaterThanOrEqual(0.9);
  }
  await page.locator('#hero a[href="#contact"]').click();
  await page.waitForTimeout(3200);
  const top = await page.evaluate(() => document.querySelector('#contact')!.getBoundingClientRect().top);
  expect(Math.abs(top)).toBeLessThan(200);
  expect(errors).toEqual([]);
});

test('hero trail: ghost pointer spawns images by itself and the mouse spawns more', async ({ page, isMobile }) => {
  await openSettled(page, '/');

  if (isMobile) {
    // Phones get the brand disc instead: decorative, grown behind the headline by itself.
    const disc = page.locator('#hero [data-hero-disc]');
    await expect(disc).toHaveAttribute('aria-hidden', 'true');
    await expect(page.locator('#hero')).toHaveAttribute('data-disc', '');
    await expect
      .poll(async () => disc.evaluate((el) => getComputedStyle(el).clipPath), { timeout: 9_000 })
      .toMatch(/circle\((?!0px)/);
    await expect(page.locator('#hero [data-trail-layer]')).toBeHidden();
  } else {
    const live = page.locator('#hero [data-trail-item][data-live]');
    // Ghost mode: nobody touches the page, images still appear.
    await expect.poll(async () => live.count(), { timeout: 9_000 }).toBeGreaterThan(0);
    await page.waitForTimeout(1600); // let ghost images fall away
    const size = page.viewportSize()!;
    await page.mouse.move(size.width * 0.2, size.height * 0.5);
    for (let k = 1; k <= 8; k++) await page.mouse.move(size.width * (0.2 + k * 0.08), size.height * (0.45 + (k % 2) * 0.1), { steps: 4 });
    await expect(live.first()).toBeVisible();
  }

  // Trail images are decoration only: no links, hidden from assistive tech, and no rotating "Now:" caption.
  await expect(page.locator('#hero [data-trail-layer] a')).toHaveCount(0);
  await expect(page.locator('#hero [data-trail-layer]')).toHaveAttribute('aria-hidden', 'true');
  expect((await page.locator('#hero').innerText()).toLowerCase()).not.toMatch(/now:|ahora:/);
});

test('preloader hands the big "Ferpy" over to the hero greeting (lands within 2px)', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { __flight?: { left: number; top: number; width: number } };
    const loop = () => {
      const el = document.querySelector('[data-pl-letters]');
      if (el) {
        const r = el.getBoundingClientRect();
        w.__flight = { left: r.left, top: r.top, width: r.width };
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  });
  await page.goto('/', { waitUntil: 'load' });
  await waitPreloaderGone(page);
  await page.waitForTimeout(800);
  const result = await page.evaluate(() => {
    const flight = (window as unknown as { __flight?: { left: number; top: number; width: number } }).__flight;
    const target = document.querySelector('[data-hero-ferpy]')!.getBoundingClientRect();
    return { flight, target: { left: target.left, top: target.top, width: target.width } };
  });
  expect(result.flight, 'the word was seen flying').toBeTruthy();
  expect(Math.abs(result.flight!.left - result.target.left)).toBeLessThanOrEqual(2);
  expect(Math.abs(result.flight!.top - result.target.top)).toBeLessThanOrEqual(2);
  expect(Math.abs(result.flight!.width - result.target.width)).toBeLessThanOrEqual(2);
  // The hero word is visible again after the handoff.
  expect(await page.evaluate(() => document.documentElement.hasAttribute('data-handoff'))).toBe(false);
  await expect(page.locator('[data-hero-ferpy]')).toBeVisible();
});

test('hero: intro paragraph and facts row show real data', async ({ page }) => {
  await openSettled(page, '/');
  await page.waitForTimeout(1500);
  const intro = page.locator('#hero p', { hasText: /Banco Comafi/ });
  await expect(intro).toBeVisible();
  await expect(intro).toContainText(/Frontend Engineer/);
  await expect(intro).toContainText(/Fullstack Developer/);
  const facts = page.locator('#hero dl dd');
  await expect(facts).toHaveCount(4);
  const texts = await facts.allInnerTexts();
  expect(texts[0]).toMatch(/\d+\+ (years|años)/i);
  expect(texts[1]).toMatch(/Buenos Aires/i);
  expect(texts[2]).toMatch(/React/i);
  expect(texts[3]).toMatch(/\d{2}:\d{2}/);
  // Facts stay inside the viewport on every project size.
  const inside = await page.evaluate(() =>
    Array.from(document.querySelectorAll<HTMLElement>('#hero dl > div')).every((el) => {
      const r = el.getBoundingClientRect();
      return r.left >= -1 && r.right <= window.innerWidth + 1;
    }),
  );
  expect(inside).toBe(true);
});
