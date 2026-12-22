'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LOCALES, localizePath, stripLocalePrefix, type Locale } from '@/lib/i18n/locale';
import { useLocale, useT } from '@/i18n/client';
import styles from './LanguageSwitcher.module.scss';

/** Minimal EN/ES switcher. Keeps the current path and (client-side) the hash. */
export default function LanguageSwitcher() {
  const router = useRouter();
  const pathname = usePathname();
  const t = useT();
  const current = useLocale();
  // Locale-free path: works whether the pathname arrives prefixed or rewritten.
  const basePath = stripLocalePrefix(pathname || '/').replace(/^\/en(?=\/|$)/, '') || '/';

  const onSwitch = (e: React.MouseEvent, locale: Locale) => {
    e.preventDefault();
    if (locale === current) return;
    const hash = typeof window !== 'undefined' ? window.location.hash : '';
    router.push(`${localizePath(basePath, locale)}${hash}`, { scroll: false });
  };

  return (
    <div className={styles.switcher} role="group" aria-label={t.nav.language}>
      {LOCALES.map((locale) => (
        <Link
          key={locale}
          href={localizePath(basePath, locale)}
          scroll={false}
          hrefLang={locale}
          lang={locale}
          className={`${styles.option} ${locale === current ? styles.active : ''}`}
          aria-current={locale === current ? 'true' : undefined}
          aria-label={`${t.nav.switchTo} ${locale.toUpperCase()}`}
          onClick={(e) => onSwitch(e, locale)}
        >
          {locale.toUpperCase()}
        </Link>
      ))}
    </div>
  );
}
