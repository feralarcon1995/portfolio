'use client'

import { type ReactNode, useRef } from 'react';
import { MQ } from '@/lib/motion/motion';
import { useGsap } from '@/lib/motion/use-gsap';
import styles from './RevealImage.module.scss';

export type RevealFrom = 'bottom' | 'top' | 'left' | 'right' | 'center';

interface RevealImageProps {
  /** The image (e.g. next/image with `fill`). Must fill its parent. */
  children: ReactNode;
  className?: string;
  from?: RevealFrom;
  /** Scrubbed vertical parallax of the photo inside the frame. */
  parallax?: boolean;
  /** Initial zoom that settles to 1 while the clip opens. */
  scale?: number;
  /** Adds data-fx="tilt" so pointer-fx tilts it (needs wirePointerFx). */
  tilt?: boolean;
  tiltLabel?: string;
}

const START_CLIP: Record<RevealFrom, string> = {
  bottom: 'inset(100% 0% 0% 0%)',
  top: 'inset(0% 0% 100% 0%)',
  left: 'inset(0% 100% 0% 0%)',
  right: 'inset(0% 0% 0% 100%)',
  center: 'inset(18% 18% 18% 18%)',
};

/** Clip-path inset reveal + inner scale + optional parallax. Fully visible without JS / with reduced motion. */
export default function RevealImage({
  children,
  className = '',
  from = 'bottom',
  parallax = false,
  scale = 1.3,
  tilt = false,
  tiltLabel,
}: RevealImageProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGsap(ref, ({ gsap, mm, scope }) => {
    mm.add(MQ.motion, () => {
      const photo = scope.querySelector('[data-reveal-photo]');
      const inner = scope.querySelector('[data-reveal-inner]');
      const trigger = { trigger: scope, start: 'top 88%', once: true };

      gsap.fromTo(
        scope,
        { clipPath: START_CLIP[from] },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: trigger },
      );
      if (inner) {
        gsap.fromTo(inner, { scale }, { scale: 1, duration: 1.8, ease: 'expo.out', scrollTrigger: trigger });
      }
      if (parallax && photo) {
        gsap.fromTo(
          photo,
          { yPercent: -6 },
          {
            yPercent: 6,
            ease: 'none',
            scrollTrigger: { trigger: scope, start: 'top bottom', end: 'bottom top', scrub: true },
          },
        );
      }
    });
  });

  return (
    <div
      ref={ref}
      className={`${styles.frame} ${className}`}
      data-fx={tilt ? 'tilt' : undefined}
      data-cursor={tilt && tiltLabel ? '' : undefined}
      data-cursor-label={tilt ? tiltLabel : undefined}
    >
      <div data-reveal-photo className={`${styles.photo} ${parallax ? styles.photoParallax : ''}`}>
        <div data-reveal-inner data-fx-inner={tilt ? '' : undefined} className={styles.inner}>
          {children}
        </div>
      </div>
    </div>
  );
}
