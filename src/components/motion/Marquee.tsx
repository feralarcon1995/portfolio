'use client'

import { Fragment, useRef } from 'react';
import { MQ } from '@/lib/motion/motion';
import { useGsap } from '@/lib/motion/use-gsap';
import Shape, { SHAPE_KINDS, type ShapeKind } from './Shape';
import styles from './Marquee.module.scss';

interface MarqueeProps {
  items: string[];
  /** Shapes cycled between items. */
  shapes?: readonly ShapeKind[];
  /** 1 = left (content moves left), -1 = right. */
  direction?: 1 | -1;
  /** Seconds for one full loop at rest = base / speed. */
  speed?: number;
  /** Flip direction when the user scrolls up and accelerate with scroll velocity. */
  scrub?: boolean;
  className?: string;
  /** Label for assistive tech; the visual loop is aria-hidden. */
  label?: string;
}

const BASE_LOOP_SECONDS = 28;

/** Infinite marquee. Static (single, wrapped row) under reduced motion / no JS. */
export default function Marquee({
  items,
  shapes = SHAPE_KINDS,
  direction = 1,
  speed = 1,
  scrub = true,
  className = '',
  label,
}: MarqueeProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGsap(ref, ({ gsap, ScrollTrigger, mm, scope }) => {
    mm.add(MQ.motion, () => {
      const track = scope.querySelector<HTMLElement>('[data-marquee-track]');
      if (!track) return;
      scope.setAttribute('data-marquee-live', '');

      // Track holds two identical halves, so moving by -50% loops seamlessly.
      const tween = gsap.to(track, {
        xPercent: direction === 1 ? -50 : 0,
        startAt: { xPercent: direction === 1 ? 0 : -50 },
        duration: BASE_LOOP_SECONDS / speed,
        ease: 'none',
        repeat: -1,
      });

      let trigger: ReturnType<typeof ScrollTrigger.create> | undefined;
      if (scrub) {
        trigger = ScrollTrigger.create({
          start: 0,
          end: 'max',
          onUpdate: (self) => {
            const flip = self.direction === 1 ? 1 : -1;
            const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 300, 5);
            gsap.to(tween, { timeScale: flip * boost, duration: 0.2, overwrite: true });
            gsap.to(tween, { timeScale: 1, duration: 1, delay: 0.2 });
          },
        });
      }

      return () => {
        trigger?.kill();
        tween.kill();
        scope.removeAttribute('data-marquee-live');
        gsap.set(track, { clearProps: 'transform' });
      };
    });
  });

  const half = (suffix: string, hidden: boolean) => (
    <div className={styles.half} aria-hidden={hidden || undefined} key={suffix}>
      {items.map((item, i) => (
        <Fragment key={`${suffix}-${i}`}>
          <span className={styles.item}>{item}</span>
          <Shape kind={shapes[i % shapes.length]} size="0.6em" className={styles.shape} />
        </Fragment>
      ))}
    </div>
  );

  return (
    <div ref={ref} className={`${styles.marquee} ${className}`} role={label ? 'group' : undefined} aria-label={label}>
      <div data-marquee-track className={styles.track}>
        {half('a', false)}
        {half('b', true)}
      </div>
    </div>
  );
}
