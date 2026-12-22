import type { GsapApi } from "@/lib/motion/motion";

export const FINE_POINTER = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

export function wirePointerFx(gsap: GsapApi["gsap"], root: Document | HTMLElement): () => void {
  const cleanups: Array<() => void> = [];
  const listen = (el: Element, type: string, fn: (event: PointerEvent) => void) => {
    el.addEventListener(type, fn as EventListener);
    cleanups.push(() => el.removeEventListener(type, fn as EventListener));
  };

  root.querySelectorAll<HTMLElement>("[data-fx='tilt']").forEach((el) => {
    const inner = el.querySelector<HTMLElement>("[data-fx-inner]");
    if (!inner) return;
    const text = el.dataset.fxLabel;
    const label = document.createElement("span");
    label.textContent = text ?? "";
    if (!text) label.style.display = "none";
    label.setAttribute("aria-hidden", "true");
    label.className = "fx-tilt-label";
    el.appendChild(label);
    gsap.set(label, { xPercent: -50, yPercent: -50, scale: 0, opacity: 0 });
    gsap.set(inner, { transformPerspective: 900 });
    const ix = gsap.quickTo(inner, "x", { duration: 0.6, ease: "power3" });
    const iy = gsap.quickTo(inner, "y", { duration: 0.6, ease: "power3" });
    const rx = gsap.quickTo(inner, "rotationX", { duration: 0.6, ease: "power3" });
    const ry = gsap.quickTo(inner, "rotationY", { duration: 0.6, ease: "power3" });
    const lx = gsap.quickTo(label, "x", { duration: 0.35, ease: "power3" });
    const ly = gsap.quickTo(label, "y", { duration: 0.35, ease: "power3" });
    const move = (event: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const nx = (event.clientX - r.left) / r.width - 0.5;
      const ny = (event.clientY - r.top) / r.height - 0.5;
      ix(nx * -16);
      iy(ny * -16);
      ry(nx * 6);
      rx(ny * -6);
      lx(event.clientX - r.left);
      ly(event.clientY - r.top);
    };
    const enter = (event: PointerEvent) => {
      const r = el.getBoundingClientRect();
      gsap.set(label, { x: event.clientX - r.left, y: event.clientY - r.top });
      gsap.to(label, { scale: 1, opacity: 1, duration: 0.45, ease: "expo.out" });
    };
    const leave = () => {
      ix(0);
      iy(0);
      rx(0);
      ry(0);
      gsap.to(label, { scale: 0, opacity: 0, duration: 0.3, ease: "power2.in" });
    };
    listen(el, "pointerenter", enter);
    listen(el, "pointermove", move);
    listen(el, "pointerleave", leave);
    cleanups.push(() => {
      label.remove();
      gsap.set(inner, { clearProps: "x,y,rotationX,rotationY,transformPerspective" });
    });
    cleanups.push(() => window.removeEventListener("blur", leave));
    window.addEventListener("blur", leave);
  });

  root.querySelectorAll<HTMLElement>("[data-fx='lens']").forEach((el) => {
    const lens = el.querySelector<HTMLElement>("[data-fx-lens]");
    if (!lens) return;
    gsap.set(lens, { "--lr": 0, "--lx": 0, "--ly": 0, visibility: "visible" });
    const lx = gsap.quickTo(lens, "--lx", { duration: 0.4, ease: "power3" });
    const ly = gsap.quickTo(lens, "--ly", { duration: 0.4, ease: "power3" });
    const move = (event: PointerEvent) => {
      const r = lens.getBoundingClientRect();
      lx(event.clientX - r.left);
      ly(event.clientY - r.top);
    };
    const enter = (event: PointerEvent) => {
      const r = lens.getBoundingClientRect();
      gsap.set(lens, { "--lx": event.clientX - r.left, "--ly": event.clientY - r.top });
      gsap.to(lens, { "--lr": Math.min(170, el.clientWidth * 0.3), duration: 0.7, ease: "expo.out" });
    };
    const leave = () => gsap.to(lens, { "--lr": 0, duration: 0.45, ease: "power2.in" });
    listen(el, "pointerenter", enter);
    listen(el, "pointermove", move);
    listen(el, "pointerleave", leave);
    window.addEventListener("blur", leave);
    cleanups.push(() => window.removeEventListener("blur", leave));
    cleanups.push(() => gsap.set(lens, { clearProps: "all" }));
  });

  root.querySelectorAll<HTMLElement>("[data-fx='reveal']").forEach((el) => {
    const overlay = el.querySelector<HTMLElement>("[data-fx-reveal]");
    if (!overlay) return;
    gsap.set(overlay, { visibility: "visible", clipPath: "circle(0% at 50% 50%)" });
    const point = (event: PointerEvent) => {
      const r = el.getBoundingClientRect();
      return `${(((event.clientX - r.left) / r.width) * 100).toFixed(1)}% ${(((event.clientY - r.top) / r.height) * 100).toFixed(1)}%`;
    };
    const enter = (event: PointerEvent) => {
      const at = point(event);
      gsap.fromTo(overlay, { clipPath: `circle(0% at ${at})` }, { clipPath: `circle(150% at ${at})`, duration: 0.8, ease: "expo.out", overwrite: true });
    };
    const leave = (event: PointerEvent) => {
      gsap.to(overlay, { clipPath: `circle(0% at ${point(event)})`, duration: 0.5, ease: "power2.in", overwrite: true });
    };
    listen(el, "pointerenter", enter);
    listen(el, "pointerleave", leave);
    cleanups.push(() => gsap.set(overlay, { clearProps: "all" }));
  });

  root.querySelectorAll<HTMLElement>("[data-fx='strips']").forEach((el) => {
    const strips = Array.from(el.querySelectorAll<HTMLElement>("[data-fx-strip]"));
    if (!strips.length) return;
    const movers = strips.map((strip, i) => {
      const depth = [0.6, 1.2, 0.3, 1, 0.5][i % 5];
      return {
        depth,
        y: gsap.quickTo(strip, "y", { duration: 0.7 + i * 0.08, ease: "power3" }),
        x: gsap.quickTo(strip, "x", { duration: 0.7 + i * 0.08, ease: "power3" }),
      };
    });
    const move = (event: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const nx = (event.clientX - r.left) / r.width - 0.5;
      const ny = (event.clientY - r.top) / r.height - 0.5;
      movers.forEach((m, i) => {
        const offset = (i - (movers.length - 1) / 2) / movers.length;
        m.y(ny * -28 * m.depth + (nx - offset) * 10 * m.depth);
        m.x(nx * -6 * m.depth);
      });
    };
    const enter = () => {
      gsap.to(strips, { scale: 1.06, duration: 0.8, ease: "expo.out", stagger: 0.03, overwrite: "auto" });
      el.classList.add("is-split");
    };
    const leave = () => {
      movers.forEach((m) => {
        m.x(0);
        m.y(0);
      });
      gsap.to(strips, { scale: 1, duration: 0.8, ease: "expo.out", stagger: 0.03, overwrite: "auto" });
      el.classList.remove("is-split");
    };
    listen(el, "pointerenter", enter);
    listen(el, "pointermove", move);
    listen(el, "pointerleave", leave);
    window.addEventListener("blur", leave);
    cleanups.push(() => window.removeEventListener("blur", leave));
    cleanups.push(() => {
      el.classList.remove("is-split");
      gsap.set(strips, { clearProps: "x,y,scale" });
    });
  });

  return () => cleanups.forEach((fn) => fn());
}
