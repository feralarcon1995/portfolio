'use client'

import { useRef } from 'react';
import { FINE_POINTER } from '@/lib/motion/pointer-fx';
import { useGsap } from '@/lib/motion/use-gsap';
import styles from './Cursor.module.scss';

const HOVERABLE = "a, button, [role='button'], summary, [data-cursor]";

/**
 * Dot + ring cursor. Mount once (layout level). Renders nothing visible on coarse pointers
 * or under reduced motion. Elements opt in to a bigger ring with `data-cursor`
 * (and an optional `data-cursor-label`); links and buttons grow it automatically.
 */
export default function Cursor() {
  const ref = useRef<HTMLDivElement>(null);

  useGsap(ref, ({ gsap, mm, scope }) => {
    mm.add(FINE_POINTER, () => {
      const dot = scope.querySelector<HTMLElement>('[data-cursor-dot]');
      const ring = scope.querySelector<HTMLElement>('[data-cursor-ring]');
      const label = scope.querySelector<HTMLElement>('[data-cursor-label]');
      if (!dot || !ring) return;

      document.documentElement.classList.add('has-custom-cursor');
      gsap.set([dot, ring], { xPercent: -50, yPercent: -50, opacity: 0 });

      const dotX = gsap.quickTo(dot, 'x', { duration: 0.08, ease: 'power3' });
      const dotY = gsap.quickTo(dot, 'y', { duration: 0.08, ease: 'power3' });
      const ringX = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3' });
      const ringY = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3' });

      let shown = false;
      const show = () => {
        if (shown) return;
        shown = true;
        gsap.to([dot, ring], { opacity: 1, duration: 0.3 });
      };
      const hide = () => {
        shown = false;
        gsap.to([dot, ring], { opacity: 0, duration: 0.3 });
      };

      const onMove = (event: PointerEvent) => {
        if (!shown) {
          gsap.set([dot, ring], { x: event.clientX, y: event.clientY });
          show();
        }
        dotX(event.clientX);
        dotY(event.clientY);
        ringX(event.clientX);
        ringY(event.clientY);
      };

      const onOver = (event: PointerEvent) => {
        const origin = event.target as Element | null;
        const target = origin?.closest<HTMLElement>(HOVERABLE);
        const text = target?.dataset.cursorLabel;
        if (label) label.textContent = text ?? '';
        // Cream cursor on red / ink surfaces so it never disappears into the accent color.
        const onDark = !!origin?.closest("[data-bg='red'], [data-bg='ink'], [data-cursor-tone='light']");
        scope.toggleAttribute('data-tone-light', onDark);
        gsap.to(ring, {
          scale: target ? (text ? 2.6 : 1.9) : 1,
          backgroundColor: target
            ? onDark
              ? 'rgba(242, 229, 191, 0.2)'
              : 'rgba(200, 41, 29, 0.18)'
            : 'rgba(200, 41, 29, 0)',
          duration: 0.4,
          ease: 'expo.out',
          overwrite: 'auto',
        });
        gsap.to(dot, { scale: target ? 0.4 : 1, duration: 0.3, overwrite: 'auto' });
      };

      document.addEventListener('pointermove', onMove);
      document.addEventListener('pointerover', onOver);
      document.documentElement.addEventListener('pointerleave', hide);
      window.addEventListener('blur', hide);

      return () => {
        document.removeEventListener('pointermove', onMove);
        document.removeEventListener('pointerover', onOver);
        document.documentElement.removeEventListener('pointerleave', hide);
        window.removeEventListener('blur', hide);
        document.documentElement.classList.remove('has-custom-cursor');
        gsap.set([dot, ring], { clearProps: 'all' });
      };
    });
  });

  return (
    <div ref={ref} className={styles.root} aria-hidden="true">
      <div data-cursor-ring className={styles.ring}>
        <span data-cursor-label className={styles.label} />
      </div>
      <div data-cursor-dot className={styles.dot} />
    </div>
  );
}
