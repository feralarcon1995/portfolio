import { beforeEach, describe, expect, it, vi } from 'vitest';

async function load() {
  vi.resetModules();
  return import('./preloader-signal');
}

describe('preloader-signal', () => {
  beforeEach(() => vi.resetModules());

  it('notifies reveal subscribers once when reveal is marked', async () => {
    const s = await load();
    const cb = vi.fn();
    s.onPreloaderReveal(cb);
    s.markPreloaderReveal();
    s.markPreloaderReveal();
    expect(cb).toHaveBeenCalledTimes(1);
  });

  it('fires immediately for late subscribers (sticky)', async () => {
    const s = await load();
    s.markPreloaderReveal();
    const cb = vi.fn();
    s.onPreloaderReveal(cb);
    expect(cb).toHaveBeenCalledTimes(1);
  });

  it('does not fire after unsubscribe', async () => {
    const s = await load();
    const cb = vi.fn();
    const off = s.onPreloaderReveal(cb);
    off();
    s.markPreloaderReveal();
    expect(cb).not.toHaveBeenCalled();
  });

  it('done implies reveal', async () => {
    const s = await load();
    const reveal = vi.fn();
    const done = vi.fn();
    s.onPreloaderReveal(reveal);
    s.onPreloaderDone(done);
    s.markPreloaderDone();
    expect(reveal).toHaveBeenCalledTimes(1);
    expect(done).toHaveBeenCalledTimes(1);
  });

  it('reveal does not imply done', async () => {
    const s = await load();
    const done = vi.fn();
    s.onPreloaderDone(done);
    s.markPreloaderReveal();
    expect(done).not.toHaveBeenCalled();
  });

  it('late done subscriber fires immediately after done', async () => {
    const s = await load();
    s.markPreloaderDone();
    const cb = vi.fn();
    s.onPreloaderDone(cb);
    expect(cb).toHaveBeenCalledTimes(1);
  });
});
