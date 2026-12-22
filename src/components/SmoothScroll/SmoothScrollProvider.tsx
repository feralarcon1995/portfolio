'use client'

import React, { createContext, useContext, useEffect, useState } from 'react';
import Lenis from 'lenis';
import { getGsap, prefersReducedMotion, scheduleRefresh, setLenis as registerLenis } from '@/lib/motion/motion';

interface SmoothScrollContextType {
  lenis: Lenis | null;
}

const SmoothScrollContext = createContext<SmoothScrollContextType>({ lenis: null });

export const useSmoothScroll = () => {
  const context = useContext(SmoothScrollContext);
  if (!context) {
    throw new Error('useSmoothScroll must be used within a SmoothScrollProvider');
  }
  return context;
};

interface SmoothScrollProviderProps {
  children: React.ReactNode;
}

/**
 * Lenis driven by the GSAP ticker so ScrollTrigger and smooth scroll share one clock.
 * Disabled under prefers-reduced-motion. Exposes the instance via context (legacy
 * consumers) and via the module-level getLenis() (GSAP-based code).
 */
export const SmoothScrollProvider: React.FC<SmoothScrollProviderProps> = ({ children }) => {
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    let cancelled = false;
    let instance: Lenis | null = null;
    const cleanups: Array<() => void> = [];

    const onAssetLoad = (event: Event) => {
      if (event.target instanceof HTMLImageElement) scheduleRefresh(200);
    };
    document.addEventListener('load', onAssetLoad, true);
    cleanups.push(() => document.removeEventListener('load', onAssetLoad, true));

    const onWindowLoad = () => scheduleRefresh(0);
    window.addEventListener('load', onWindowLoad);
    cleanups.push(() => window.removeEventListener('load', onWindowLoad));

    document.fonts?.ready?.then(() => {
      if (!cancelled) scheduleRefresh(0);
    });

    getGsap().then(({ gsap, ScrollTrigger }) => {
      if (cancelled || prefersReducedMotion()) return;

      instance = new Lenis({ duration: 1.15, smoothWheel: true });
      registerLenis(instance);
      setLenis(instance);
      instance.on('scroll', ScrollTrigger.update);

      const tick = (time: number) => instance?.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      cleanups.push(() => gsap.ticker.remove(tick));

      const handleAnchorClick = (event: MouseEvent) => {
        if (event.defaultPrevented) return;
        const target = event.target;
        if (!(target instanceof Element)) return;
        const anchor = target.closest("a[href^='#']");
        if (!(anchor instanceof HTMLAnchorElement)) return;
        const href = anchor.getAttribute('href');
        if (!href || href.length < 2) return;
        let destination: Element | null = null;
        try {
          destination = document.querySelector(href);
        } catch {
          return;
        }
        if (!(destination instanceof HTMLElement)) return;
        event.preventDefault();
        const spacer = destination.parentElement?.classList.contains('pin-spacer')
          ? destination.parentElement
          : destination;
        instance?.scrollTo(spacer, { offset: 0 });
      };
      document.addEventListener('click', handleAnchorClick);
      cleanups.push(() => document.removeEventListener('click', handleAnchorClick));

      scheduleRefresh(0);
    });

    return () => {
      cancelled = true;
      cleanups.forEach((fn) => fn());
      registerLenis(null);
      instance?.destroy();
      setLenis(null);
    };
  }, []);

  return <SmoothScrollContext.Provider value={{ lenis }}>{children}</SmoothScrollContext.Provider>;
};
