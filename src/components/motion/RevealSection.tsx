'use client'

import { type ReactNode, useRef } from 'react';
import { MQ } from '@/lib/motion/motion';
import { useGsap } from '@/lib/motion/use-gsap';

export type SectionBg = 'paper' | 'paper-2' | 'red' | 'ink';

interface RevealSectionProps {
  children: ReactNode;
  className?: string;
  id?: string;
  /** Reveal each direct child separately instead of the whole section. */
  stagger?: boolean;
  /** Drives <PageBackground />. */
  bg?: SectionBg;
  as?: 'section' | 'div';
}

/** Fade + rise on scroll. Content is visible without JS and under reduced motion. */
export default function RevealSection({
  children,
  className,
  id,
  stagger = false,
  bg,
  as = 'section',
}: RevealSectionProps) {
  const ref = useRef<HTMLElement>(null);
  const Tag = as as 'section';

  useGsap(ref, ({ gsap, mm, scope }) => {
    mm.add(MQ.motion, () => {
      const targets = stagger ? Array.from(scope.children) : [scope];
      targets.forEach((target) => {
        gsap.fromTo(
          target,
          { opacity: 0, y: 48 },
          {
            opacity: 1,
            y: 0,
            duration: 1.1,
            ease: 'expo.out',
            scrollTrigger: { trigger: target, start: 'top 90%', once: true },
          },
        );
      });
    });
  });

  return (
    <Tag ref={ref} id={id} data-bg={bg} className={className}>
      {children}
    </Tag>
  );
}
