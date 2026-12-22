import Link from 'next/link';
import { useRouter } from 'next/router';
import { LOCALES, normalizeLocale, type Locale } from '@/lib/i18n/locale';
import { useT } from '@/i18n';
import styles from './LanguageSwitcher.module.scss';

/** Minimal EN/ES switcher. Keeps the current path and (client-side) the hash. */
export default function LanguageSwitcher() {
  const router = useRouter();
  const t = useT();
  const current = normalizeLocale(router.locale);
  const path = router.asPath.split('#')[0];

  const onSwitch = (e: React.MouseEvent, locale: Locale) => {
    if (locale === current) {
      e.preventDefault();
      return;
    }
    e.preventDefault();
    const hash = typeof window !== 'undefined' ? window.location.hash : '';
    void router.push(`${path}${hash}`, undefined, { locale, scroll: false });
  };

  return (
    <div className={styles.switcher} role="group" aria-label={t.nav.language}>
      {LOCALES.map((locale) => (
        <Link
          key={locale}
          href={path}
          locale={locale}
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
