type Listener = () => void;
type SignalName = "reveal" | "done";

const fired: Record<SignalName, boolean> = { reveal: false, done: false };
const listeners: Record<SignalName, Set<Listener>> = { reveal: new Set(), done: new Set() };

function emit(name: SignalName): void {
  if (fired[name]) return;
  fired[name] = true;
  const pending = Array.from(listeners[name]);
  listeners[name].clear();
  // Deferred out of the caller: signals are emitted from inside the preloader GSAP timeline/context, and any tween a
  // listener creates synchronously would be recorded in that context and reverted when the preloader unmounts
  // (hero/nav/project intros snapping back to opacity 0 as soon as the intro ended).
  const run = () => pending.forEach((listener) => listener());
  if (typeof window === "undefined") run();
  else window.setTimeout(run, 0);
}

function subscribe(name: SignalName, callback: Listener): () => void {
  if (fired[name]) {
    callback();
    return () => {};
  }
  listeners[name].add(callback);
  return () => listeners[name].delete(callback);
}

export function markPreloaderReveal(): void {
  emit("reveal");
}

export function markPreloaderDone(): void {
  emit("reveal");
  emit("done");
}

export function onPreloaderReveal(callback: Listener): () => void {
  return subscribe("reveal", callback);
}

export function onPreloaderDone(callback: Listener): () => void {
  return subscribe("done", callback);
}
