'use client'

import Link from '@/components/LocaleLink/LocaleLink';
import styles from './style.module.scss';
import LanguageSwitcher from '../LanguageSwitcher';
import { useT } from '@/i18n/client';

interface BurgerProps {
  openMenu: () => void;
}

export default function Burger({ openMenu }: BurgerProps) {
  const t = useT();
  return (
    <nav className={styles.nav} aria-label={t.nav.primary}>
      <Link href="/" className={styles.logo}>
        MEDICENFERPY
      </Link>
      <div className={styles.right}>
        <LanguageSwitcher />
        <button type="button" className={styles.menuTrigger} onClick={openMenu} aria-label={t.nav.openMenu}>
          <span className={`material-symbols-outlined ${styles.menuIcon}`}>menu</span>
        </button>
      </div>
    </nav>
  );
}
