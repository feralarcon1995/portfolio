'use client';

import LocaleLink from '@/components/LocaleLink/LocaleLink';
import { useT } from '@/i18n/client';

export default function NotFoundView() {
  const t = useT();
  return (
    <section
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeContent: 'center',
        gap: '1rem',
        padding: '2rem',
        textAlign: 'center',
        fontFamily: 'var(--font-monument), sans-serif',
      }}
    >
      <p style={{ fontSize: '5rem', margin: 0 }}>{t.notFound.code}</p>
      <h1 style={{ fontSize: '1.5rem', margin: 0 }}>{t.notFound.title}</h1>
      <p style={{ margin: 0, fontFamily: 'var(--font-founder), sans-serif' }}>{t.notFound.body}</p>
      <LocaleLink href="/" style={{ textDecoration: 'underline' }}>
        {t.notFound.back}
      </LocaleLink>
    </section>
  );
}
