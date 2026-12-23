import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import { OG_SIZE, buildOgContent, type OgInput } from './content';

const fontsDir = path.join(process.cwd(), 'src', 'assets', 'fonts');

/** Brand palette: mirrors the theme tokens in globals.css (--ink, --paper, --red). */
type Palette = { ink: string; cream: string; accent: string };
const FALLBACK_PALETTE: Palette = { ink: '#1A1110', cream: '#F1EDE0', accent: '#5876B6' };

/** Reads the live tokens from globals.css so the share images follow the theme; FALLBACK_PALETTE if unreadable. */
let palettePromise: Promise<Palette> | undefined;
function loadPalette(): Promise<Palette> {
  palettePromise ??= readFile(path.join(process.cwd(), 'src', 'styles', 'globals.css'), 'utf8')
    .then((css) => {
      const token = (name: string, fallback: string) =>
        css.match(new RegExp(`--${name}:[ \\t]*(#[0-9a-fA-F]{6})`))?.[1] ?? fallback;
      return {
        ink: token('ink', FALLBACK_PALETTE.ink),
        cream: token('paper', FALLBACK_PALETTE.cream),
        accent: token('red', FALLBACK_PALETTE.accent),
      };
    })
    .catch(() => FALLBACK_PALETTE);
  return palettePromise;
}

let fontsPromise: Promise<[Buffer, Buffer]> | undefined;
function loadFonts() {
  fontsPromise ??= Promise.all([
    readFile(path.join(fontsDir, 'MonumentExtended-Bold.otf')),
    readFile(path.join(fontsDir, 'founders-grotesk-test-semibold.woff')),
  ]);
  return fontsPromise;
}

/** Captured screenshot (scripts/capture-og.mjs) as a data URL, or null when this page has none yet. */
async function loadCapture(locale: string, slug: string): Promise<string | null> {
  try {
    const file = await readFile(path.join(process.cwd(), 'public', 'og', locale, `${slug}.jpg`));
    return `data:image/jpeg;base64,${file.toString('base64')}`;
  } catch {
    return null;
  }
}

/**
 * 1200x630 share image. With a captured screenshot: a cream frame around the real page plus a name/title strip.
 * Without one (or when the capture is missing): the generated brand card (cream, ink type, red disc).
 */
export async function renderOgImage(input: OgInput, slug?: string): Promise<ImageResponse> {
  const content = buildOgContent(input);
  const [monument, founders] = await loadFonts();
  const { ink: INK, cream: CREAM, accent: RED } = await loadPalette();
  const capture = slug ? await loadCapture(input.locale, slug) : null;
  if (capture) {
    return new ImageResponse(
      (
        <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: CREAM, padding: 24, fontFamily: 'Founders' }}>
          <div style={{ display: 'flex', flex: 1, position: 'relative', overflow: 'hidden', borderRadius: 18, border: `3px solid ${INK}` }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={capture} alt="" width={1146} height={500} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 66, color: INK, fontSize: 26 }}>
            <div style={{ display: 'flex', alignItems: 'center', letterSpacing: 1 }}>
              <div style={{ width: 18, height: 18, borderRadius: 9999, background: RED, marginRight: 14, display: 'flex' }} />
              Fernando Alarcon — Frontend Engineer
            </div>
            <div style={{ display: 'flex', fontFamily: 'Monument', fontSize: 28, textTransform: 'uppercase' }}>{content.title}</div>
          </div>
        </div>
      ),
      {
        ...OG_SIZE,
        fonts: [
          { name: 'Monument', data: monument, weight: 700, style: 'normal' },
          { name: 'Founders', data: founders, weight: 600, style: 'normal' },
        ],
      },
    );
  }
  const titleSize = content.title.length > 28 ? 64 : content.title.length > 16 ? 84 : 104;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: CREAM,
          color: INK,
          padding: '64px 72px',
          position: 'relative',
          fontFamily: 'Founders',
        }}
      >
        <div
          style={{
            position: 'absolute',
            right: -140,
            top: -140,
            width: 520,
            height: 520,
            borderRadius: 9999,
            background: RED,
            display: 'flex',
          }}
        />
        <div
          style={{
            position: 'absolute',
            right: 250,
            bottom: 70,
            width: 120,
            height: 120,
            borderRadius: 9999,
            border: `10px solid ${INK}`,
            display: 'flex',
          }}
        />
        <div style={{ display: 'flex', alignItems: 'center', fontSize: 30, letterSpacing: 4, textTransform: 'uppercase' }}>
          <div style={{ width: 22, height: 22, borderRadius: 9999, background: RED, marginRight: 16, display: 'flex' }} />
          {content.eyebrow}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', maxWidth: 900 }}>
          <div style={{ fontFamily: 'Monument', fontSize: titleSize, lineHeight: 1.05, display: 'flex' }}>
            {content.title}
          </div>
          <div style={{ fontSize: 38, marginTop: 28, display: 'flex' }}>{content.subtitle}</div>
        </div>
        <div style={{ display: 'flex', fontSize: 28 }}>
          <div style={{ display: 'flex' }}>{content.domain}</div>
          <div style={{ display: 'flex', color: RED, marginLeft: 24 }}>@medicenferpy</div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: 'Monument', data: monument, weight: 700, style: 'normal' },
        { name: 'Founders', data: founders, weight: 600, style: 'normal' },
      ],
    },
  );
}
