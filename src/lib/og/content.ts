import type { Locale } from '@/lib/i18n/locale';

export const OG_SIZE = { width: 1200, height: 630 } as const;
export const OG_DOMAIN = 'feralarcon.com.ar';

export type OgContent = {
  eyebrow: string;
  title: string;
  subtitle: string;
  domain: string;
};

export type OgInput =
  | { kind: 'home'; locale: Locale }
  | { kind: 'project'; locale: Locale; title: string; category: string; role: string; year: string }
  | { kind: 'journal'; locale: Locale; title: string; company: string; date: string };

const COPY: Record<Locale, { portfolio: string; role: string; journal: string }> = {
  en: { portfolio: 'Portfolio', role: 'Frontend & Fullstack Developer — Buenos Aires, Argentina', journal: 'Journal' },
  es: { portfolio: 'Portfolio', role: 'Desarrollador Frontend y Fullstack — Buenos Aires, Argentina', journal: 'Bitácora' },
};

/** Cuts on a word boundary and appends an ellipsis; the result never exceeds `max` characters. */
export function truncate(text: string, max: number): string {
  const clean = text.trim();
  if (clean.length <= max) return clean;
  const slice = clean.slice(0, max - 1);
  const cut = slice.lastIndexOf(' ');
  return `${(cut > 0 ? slice.slice(0, cut) : slice).trimEnd()}…`;
}

export function buildOgContent(input: OgInput): OgContent {
  const copy = COPY[input.locale];
  switch (input.kind) {
    case 'home':
      return { eyebrow: copy.portfolio, title: 'Fernando Alarcón', subtitle: copy.role, domain: OG_DOMAIN };
    case 'project':
      return {
        eyebrow: truncate(input.category, 40),
        title: truncate(input.title, 48),
        subtitle: truncate(`${input.role} · ${input.year}`, 70),
        domain: OG_DOMAIN,
      };
    case 'journal':
      return {
        eyebrow: copy.journal,
        title: truncate(input.company, 48),
        subtitle: truncate(`${input.title} · ${input.date}`, 70),
        domain: OG_DOMAIN,
      };
  }
}
