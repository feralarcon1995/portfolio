import type { ScrollTrigger as ScrollTriggerType } from "gsap/ScrollTrigger";
import type Lenis from "lenis";

export type GsapApi = {
  gsap: typeof import("gsap").gsap;
  ScrollTrigger: typeof ScrollTriggerType;
};

let registration: Promise<GsapApi> | null = null;
let lenisInstance: Lenis | null = null;
let scrollLocked = false;
let refreshTimer: number | undefined;

export const MQ = {
  mobile: "(max-width: 767px) and (prefers-reduced-motion: no-preference)",
  desktop: "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
  motion: "(prefers-reduced-motion: no-preference)",
  reduce: "(prefers-reduced-motion: reduce)",
} as const;

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia(MQ.reduce).matches;
}

export const EASE_OUT = "expo.out";
export const EASE_IN = "expo.in";
export const EASE_IN_OUT = "expo.inOut";

export const EASE_OUT_CURVE = [0.16, 1, 0.3, 1] as const;
export const EASE_IN_CURVE = [0.7, 0, 0.84, 0] as const;

export async function getGsap(): Promise<GsapApi> {
  if (typeof window === "undefined") {
    throw new Error("GSAP can only run in the browser.");
  }

  registration ??= Promise.all([import("gsap"), import("gsap/ScrollTrigger"), import("gsap/MotionPathPlugin")]).then(
    ([gsapModule, scrollModule, motionPathModule]) => {
      const gsap = gsapModule.gsap;
      const ScrollTrigger = scrollModule.ScrollTrigger;
      gsap.registerPlugin(ScrollTrigger, motionPathModule.MotionPathPlugin);
      ScrollTrigger.config({ ignoreMobileResize: true });
      return { gsap, ScrollTrigger };
    },
  );

  return registration;
}

export function scheduleRefresh(delay = 120): void {
  if (typeof window === "undefined") return;
  window.clearTimeout(refreshTimer);
  refreshTimer = window.setTimeout(() => {
    getGsap().then(({ ScrollTrigger }) => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    });
  }, delay);
}

export function setLenis(instance: Lenis | null): void {
  lenisInstance = instance;
  if (instance && scrollLocked) instance.stop();
}

export function getLenis(): Lenis | null {
  return lenisInstance;
}

export function lockScroll(locked: boolean): void {
  scrollLocked = locked;
  if (typeof document !== "undefined") {
    document.documentElement.classList.toggle("is-locked", locked);
  }
  if (!lenisInstance) return;
  if (locked) lenisInstance.stop();
  else lenisInstance.start();
}

/** Document-space top of an element, ignoring transforms (offsetTop chain), so scroll ranges stay stable while it is animated. */
export function docTop(el: HTMLElement): number {
  let y = 0;
  let node: HTMLElement | null = el;
  while (node) {
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return y;
}
