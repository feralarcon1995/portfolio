'use client'

import type { ReactNode } from 'react';
import { useRef } from 'react';
import { FINE_POINTER } from '@/lib/motion/pointer-fx';
import { useGsap } from '@/lib/motion/use-gsap';
import SweepButton, { type SweepTone } from './SweepButton';
import styles from './MagneticButton.module.scss';

interface MagneticButtonProps {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  type?: 'button' | 'submit';
  disabled?: boolean;
  tone?: SweepTone;
  className?: string;
  /** Pull strength (0-1). */
  strength?: number;
}

/** SweepButton that leans toward the pointer on fine-pointer devices. */
export default function MagneticButton({ strength = 0.3, ...button }: MagneticButtonProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useGsap(ref, ({ gsap, mm, scope }) => {
    mm.add(FINE_POINTER, () => {
      const el = scope.firstElementChild as HTMLElement | null;
      if (!el) return;
      const moveX = gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3' });
      const moveY = gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3' });
      const handleMove = (event: MouseEvent) => {
        const rect = el.getBoundingClientRect();
        moveX((event.clientX - (rect.left + rect.width / 2)) * strength);
        moveY((event.clientY - (rect.top + rect.height / 2)) * strength);
      };
      const handleLeave = () => {
        moveX(0);
        moveY(0);
      };
      el.addEventListener('mousemove', handleMove);
      el.addEventListener('mouseleave', handleLeave);
      return () => {
        el.removeEventListener('mousemove', handleMove);
        el.removeEventListener('mouseleave', handleLeave);
        gsap.set(el, { clearProps: 'x,y' });
      };
    });
  });

  return (
    <span ref={ref} className={styles.wrap}>
      <SweepButton {...button} />
    </span>
  );
}
