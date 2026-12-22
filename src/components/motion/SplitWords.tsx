'use client'

import { useRef } from 'react';
import { MQ } from '@/lib/motion/motion';
import { useGsap } from '@/lib/motion/use-gsap';
import styles from './SplitWords.module.scss';

interface SplitWordsProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'div';
  className?: string;
  /** ScrollTrigger start. */
  start?: string;
  stagger?: number;
  /** Optional bare data attribute on the element (e.g. "data-hero-title"). */
  dataAttr?: string;
}

/** Word-by-word masked rise. Final state is plain visible text (SSR / no-JS / reduced motion). */
export default function SplitWords({
  text,
  as = 'h2',
  className = '',
  start = 'top 88%',
  stagger = 0.06,
  dataAttr,
}: SplitWordsProps) {
  const ref = useRef<HTMLElement>(null);
  const words = text.split(' ');
  const Tag = as as 'h2';

  useGsap(ref, ({ gsap, mm, scope }) => {
    mm.add(MQ.motion, () => {
      gsap.fromTo(
        scope.querySelectorAll('[data-split-word]'),
        { yPercent: 115 },
        {
          yPercent: 0,
          duration: 1,
          ease: 'expo.out',
          stagger,
          scrollTrigger: { trigger: scope, start, once: true },
        },
      );
    });
  });

  return (
    <Tag ref={ref as React.RefObject<HTMLHeadingElement>} className={className} {...(dataAttr ? { [dataAttr]: '' } : {})}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, index) => (
          <span key={index} className={styles.mask}>
            <span data-split-word className={styles.word}>
              {word}
              {index < words.length - 1 ? ' ' : ''}
            </span>
          </span>
        ))}
      </span>
    </Tag>
  );
}
