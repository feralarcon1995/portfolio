type Listener = () => void;
type SignalName = "reveal" | "done";

const fired: Record<SignalName, boolean> = { reveal: false, done: false };
const listeners: Record<SignalName, Set<Listener>> = { reveal: new Set(), done: new Set() };

function emit(name: SignalName): void {
  if (fired[name]) return;
  fired[name] = true;
  listeners[name].forEach((listener) => listener());
  listeners[name].clear();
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
