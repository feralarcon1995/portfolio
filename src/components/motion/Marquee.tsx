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
  /** Multiplier of the base reading speed (about 110 px/s). */
  speed?: number;
  /** Flip direction when the user scrolls up and accelerate with scroll velocity. */
  scrub?: boolean;
  className?: string;
  /** Label for assistive tech; the visual loop is aria-hidden. */
  label?: string;
}

/** Resting speed in px/s: slow enough to read, never stalls. */
const BASE_PX_PER_SECOND = 110;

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
      const half = track.firstElementChild as HTMLElement | null;
      const loopSeconds = () => Math.max(8, (half?.offsetWidth ?? 2400) / (BASE_PX_PER_SECOND * speed));
      const tween = gsap.to(track, {
        xPercent: direction === 1 ? -50 : 0,
        startAt: { xPercent: direction === 1 ? 0 : -50 },
        duration: loopSeconds(),
        ease: 'none',
        repeat: -1,
      });

      // Scroll only modulates the always-running base: velocity boosts the speed (smoothed, clamped) and scrolling up
      // flips the direction; once the page is still it eases back to the resting speed instead of stalling.
      let velocity = 0;
      let heading = 1;
      let smooth = 1;
      let trigger: ReturnType<typeof ScrollTrigger.create> | undefined;
      let tick: (() => void) | undefined;
      if (scrub) {
        trigger = ScrollTrigger.create({
          start: 0,
          end: 'max',
          onUpdate: (self) => {
            velocity = self.getVelocity();
            if (Math.abs(velocity) > 40) heading = self.direction === 1 ? 1 : -1;
          },
        });
        tick = () => {
          velocity *= 0.94;
          if (Math.abs(velocity) < 40) heading = 1;
          const target = heading * (1 + Math.min(Math.abs(velocity) / 450, 4));
          smooth += (target - smooth) * 0.08;
          tween.timeScale(smooth);
        };
        gsap.ticker.add(tick);
      }

      return () => {
        if (tick) gsap.ticker.remove(tick);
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
