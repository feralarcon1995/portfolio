'use client'

import { type PointerEvent, type ReactNode, useState } from 'react';
import Link from '@/components/LocaleLink/LocaleLink';
import styles from './SweepButton.module.scss';

export type SweepTone = 'outline' | 'ink' | 'red' | 'paper';

interface SweepButtonProps {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  type?: 'button' | 'submit';
  disabled?: boolean;
  tone?: SweepTone;
  className?: string;
  external?: boolean;
}

/** Pill button whose fill sweeps in from the side the pointer entered. */
export default function SweepButton({
  children,
  href,
  onClick,
  type = 'button',
  disabled,
  tone = 'outline',
  className = '',
  external,
}: SweepButtonProps) {
  const [origin, setOrigin] = useState<'left' | 'right'>('left');
  const onEnter = (event: PointerEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setOrigin(event.clientX - rect.left < rect.width / 2 ? 'left' : 'right');
  };

  const classes = `${styles.button} ${styles[tone]} ${className}`;
  const inner = (
    <>
      <span
        aria-hidden="true"
        className={`${styles.fill} ${origin === 'left' ? styles.fromLeft : styles.fromRight}`}
      />
      <span className={styles.label}>{children}</span>
    </>
  );

  if (href) {
    const isExternal = external ?? /^https?:\/\//.test(href);
    if (isExternal || href.startsWith('#')) {
      return (
        <a
          href={href}
          onPointerEnter={onEnter}
          className={classes}
          {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
          {inner}
        </a>
      );
    }
    return (
      <Link href={href} onPointerEnter={onEnter} className={classes}>
        {inner}
      </Link>
    );
  }

  return (
    <button type={type} onClick={onClick} onPointerEnter={onEnter} disabled={disabled} className={classes}>
      {inner}
    </button>
  );
}
