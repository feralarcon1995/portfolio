import { type RefObject, useEffect, useRef } from "react";
import { type GsapApi, getGsap, scheduleRefresh } from "@/lib/motion/motion";

type MatchMediaInstance = ReturnType<GsapApi["gsap"]["matchMedia"]>;

export type GsapSetup = (api: GsapApi & { mm: MatchMediaInstance; scope: HTMLElement }) => void | (() => void);

export function useGsap<T extends HTMLElement>(scopeRef: RefObject<T | null>, setup: GsapSetup): void {
  const setupRef = useRef(setup);

  useEffect(() => {
    setupRef.current = setup;
  });

  useEffect(() => {
    let cancelled = false;
    let revert = () => {};

    getGsap().then((api) => {
      const scope = scopeRef.current;
      if (cancelled || !scope) return;
      const mm = api.gsap.matchMedia(scope);
      const ctx = api.gsap.context(() => setupRef.current({ ...api, mm, scope }), scope);
      revert = () => {
        mm.revert();
        ctx.revert();
      };
      scheduleRefresh();
    });

    return () => {
      cancelled = true;
      revert();
    };
  }, [scopeRef]);
}
