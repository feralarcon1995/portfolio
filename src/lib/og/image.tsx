import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import { OG_SIZE, buildOgContent, type OgInput } from './content';

const INK = '#1A1110';
const CREAM = '#F2E5BF';
const RED = '#C8291D';

const fontsDir = path.join(process.cwd(), 'src', 'assets', 'fonts');

let fontsPromise: Promise<[Buffer, Buffer]> | undefined;
function loadFonts() {
  fontsPromise ??= Promise.all([
    readFile(path.join(fontsDir, 'MonumentExtended-Bold.otf')),
    readFile(path.join(fontsDir, 'founders-grotesk-test-semibold.woff')),
  ]);
  return fontsPromise;
}

/** 1200x630 brand card: cream background, ink type, red disc accent. */
export async function renderOgImage(input: OgInput): Promise<ImageResponse> {
  const content = buildOgContent(input);
  const [monument, founders] = await loadFonts();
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
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 28 }}>
          <div style={{ display: 'flex' }}>{content.domain}</div>
          <div style={{ display: 'flex', color: RED, marginRight: 0 }}>@medicenferpy</div>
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
