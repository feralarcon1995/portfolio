'use client'

import { useEffect } from 'react';
import { MQ, getGsap } from '@/lib/motion/motion';

const DEFAULT_COLORS: Record<string, string> = {
  paper: '#F2E5BF',
  'paper-2': '#EADBB0',
  red: '#C8291D',
  ink: '#1A1110',
};

interface PageBackgroundProps {
  /** data-bg value -> color. Defaults to the site palette. */
  colors?: Record<string, string>;
  duration?: number;
}

/**
 * Tweens <body> background to the color of the `[data-bg]` section under the viewport middle.
 * Adds `html.bg-driven` while active so sections can drop their own background.
 * Renders nothing; no-op under reduced motion.
 */
export default function PageBackground({ colors = DEFAULT_COLORS, duration = 0.9 }: PageBackgroundProps) {
  useEffect(() => {
    let cancelled = false;
    let revert = () => {};

    getGsap().then(({ gsap, ScrollTrigger }) => {
      if (cancelled) return;
      const mm = gsap.matchMedia();
      mm.add(MQ.motion, () => {
        const root = document.documentElement;
        let current = '';

        root.classList.add('bg-driven');

        const update = () => {
          // Re-queried so client-side route changes (different sections) are picked up.
          const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-bg]'));
          const probe = window.innerHeight * 0.5;
          const active = sections.find((section) => {
            const box = (
              section.parentElement?.classList.contains('pin-spacer') ? section.parentElement : section
            ).getBoundingClientRect();
            return box.top <= probe && box.bottom > probe;
          });
          const next = active?.dataset.bg ?? '';
          if (!next || next === current || !colors[next]) return;
          current = next;
          gsap.to(document.body, { backgroundColor: colors[next], duration, ease: 'power2.out', overwrite: true });
        };

        const trigger = ScrollTrigger.create({ start: 0, end: 'max', onUpdate: update, onRefresh: update });
        update();

        return () => {
          trigger.kill();
          root.classList.remove('bg-driven');
          gsap.set(document.body, { clearProps: 'backgroundColor' });
        };
      });
      revert = () => mm.revert();
    });

    return () => {
      cancelled = true;
      revert();
    };
  }, [colors, duration]);

  return null;
}
