'use client'

import type { CSSProperties } from 'react';

export type ShapeKind = 'circle' | 'half-circle' | 'plus' | 'ring';

export const SHAPE_KINDS: readonly ShapeKind[] = ['circle', 'half-circle', 'plus', 'ring'];

interface ShapeProps {
  kind: ShapeKind;
  /** CSS size of the square box (e.g. 24, "2rem"). */
  size?: number | string;
  className?: string;
  style?: CSSProperties;
}

/** Decorative geometric shape. Inherits `currentColor`; always aria-hidden. */
export default function Shape({ kind, size = 24, className, style }: ShapeProps) {
  const dimension = typeof size === 'number' ? `${size}px` : size;
  return (
    <svg
      viewBox="0 0 24 24"
      width={dimension}
      height={dimension}
      className={className}
      style={{ flex: 'none', ...style }}
      aria-hidden="true"
      focusable="false"
      data-shape={kind}
    >
      {kind === 'circle' && <circle cx="12" cy="12" r="10" fill="currentColor" />}
      {kind === 'half-circle' && <path d="M2 16a10 10 0 0 1 20 0Z" fill="currentColor" />}
      {kind === 'plus' && <path d="M9.5 2h5v7.5H22v5h-7.5V22h-5v-7.5H2v-5h7.5Z" fill="currentColor" />}
      {kind === 'ring' && <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="3" />}
    </svg>
  );
}
