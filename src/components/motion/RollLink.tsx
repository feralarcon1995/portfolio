'use client'

import type { ReactNode } from 'react';
import Link from '@/components/LocaleLink/LocaleLink';
import styles from './RollLink.module.scss';

/** Two stacked copies of the label; hovering the parent `.group` (or RollLink itself) rolls them up. */
export function RollLabel({ children, underline = true }: { children: ReactNode; underline?: boolean }) {
  return (
    <span className={styles.label}>
      <span className={styles.clip}>
        <span className={styles.line}>{children}</span>
        <span aria-hidden="true" className={`${styles.line} ${styles.lineClone}`}>
          {children}
        </span>
      </span>
      {underline && <span aria-hidden="true" className={styles.underline} />}
    </span>
  );
}

interface RollLinkProps {
  href: string;
  children: ReactNode;
  className?: string;
  underline?: boolean;
  onClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void;
  /** Marks the link as the current location (aria-current). */
  current?: boolean;
}

export default function RollLink({
  href,
  children,
  className = '',
  underline = true,
  onClick,
  current,
}: RollLinkProps) {
  const classes = `${styles.link} ${className}`;
  const external = /^https?:\/\//.test(href);
  const ariaCurrent = current ? ('true' as const) : undefined;
  if (external || href.startsWith('#')) {
    return (
      <a
        href={href}
        className={classes}
        onClick={onClick}
        aria-current={ariaCurrent}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        <RollLabel underline={underline}>{children}</RollLabel>
      </a>
    );
  }
  return (
    <Link href={href} className={classes} onClick={onClick} aria-current={ariaCurrent}>
      <RollLabel underline={underline}>{children}</RollLabel>
    </Link>
  );
}
