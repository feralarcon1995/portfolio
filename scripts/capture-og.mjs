/**
 * Captures 1200x630 screenshots of every page (both locales) for the Open Graph / Twitter images.
 * Output: public/og/<locale>/<slug>.jpg (optimized, < 300KB). Needs a production build (`npm run build`).
 * Usage: npm run og:capture   (starts `next start` on :3200 when nothing is listening there)
 */
import { spawn, execSync } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const PORT = 3200;
const BASE = `http://localhost:${PORT}`;
const OUT = path.join(process.cwd(), 'public', 'og');
const MAX_BYTES = 300 * 1024;

async function isUp() {
  try {
    const res = await fetch(BASE, { signal: AbortSignal.timeout(1500) });
    return res.ok;
  } catch {
    return false;
  }
}

async function startServer() {
  if (await isUp()) return null;
  const child = spawn('npx', ['next', 'start', '-p', String(PORT)], { shell: true, stdio: 'ignore' });
  for (let i = 0; i < 60; i++) {
    if (await isUp()) return child;
    await new Promise((r) => setTimeout(r, 500));
  }
  child.kill();
  throw new Error('next start did not become ready (run `npm run build` first)');
}

function stopServer(child) {
  if (!child) return;
  try {
    if (process.platform === 'win32') execSync(`taskkill /PID ${child.pid} /T /F`, { stdio: 'ignore' });
    else child.kill('SIGTERM');
  } catch {
    /* already gone */
  }
}

/** { locale, slug, url } for every page listed in the sitemap. */
async function routesFromSitemap() {
  const xml = await (await fetch(`${BASE}/sitemap.xml`)).text();
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const seen = new Set();
  return locs
    .map((loc) => {
      const { pathname } = new URL(loc);
      const locale = pathname === '/es' || pathname.startsWith('/es/') ? 'es' : 'en';
      const rest = pathname.replace(/^\/es(?=\/|$)/, '').replace(/^\/+|\/+$/g, '');
      return { locale, slug: rest ? rest.replace(/\//g, '-') : 'home', url: `${BASE}${pathname}` };
    })
    .filter(({ locale, slug }) => {
      const key = `${locale}/${slug}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

async function toJpeg(png) {
  for (const quality of [82, 74, 66, 58, 50]) {
    const jpg = await sharp(png).jpeg({ quality, mozjpeg: true }).toBuffer();
    if (jpg.length <= MAX_BYTES || quality === 50) return jpg;
  }
}

const server = await startServer();
try {
  const routes = await routesFromSitemap();
  console.log(`capturing ${routes.length} pages`);
  const browser = await chromium.launch({ channel: 'msedge' });
  for (const { locale, slug, url } of routes) {
    const context = await browser.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    await page.addStyleTag({ content: '' }).catch(() => {});
    await page.goto(url, { waitUntil: 'load' });
    await page.waitForFunction(() => !document.querySelector('[data-preloader]'), null, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(1800);
    // No custom cursor in the picture.
    await page.addStyleTag({ content: '[data-cursor-ring],[data-cursor-dot]{display:none!important} *{cursor:none!important}' });
    if (slug === 'home') {
      // Draw a quick stroke across the hero so a handful of trail images are on screen at once.
      for (let k = 0; k <= 10; k++) await page.mouse.move(180 + k * 84, 250 + Math.sin(k * 0.9) * 90, { steps: 3 });
      await page.waitForTimeout(1000);
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    const png = await page.screenshot({ type: 'png' });
    const jpg = await toJpeg(png);
    const dir = path.join(OUT, locale);
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, `${slug}.jpg`), jpg);
    console.log(`  ${locale}/${slug}.jpg  ${(jpg.length / 1024).toFixed(0)} KB`);
    await context.close();
  }
  await browser.close();
} finally {
  stopServer(server);
}
