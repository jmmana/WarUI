/**
 * Observes the width of an element. Every access to `ResizeObserver` is
 * guarded; only a change of at least one pixel is reported, and an immediate
 * flip back to the width before last (a layout feedback loop) is ignored
 * after three flips within 50 ms. Returns the stop function, or `undefined`
 * when no observer could be created.
 */
export function watchContainerWidth(
  target: HTMLElement,
  initialWidth: number | null,
  onWidth: (width: number) => void,
): (() => void) | undefined {
  const Observer = (globalThis as { ResizeObserver?: typeof ResizeObserver })
    .ResizeObserver;
  if (typeof Observer !== 'function') return undefined;
  let last = initialWidth;
  let before: number | null = null;
  let lastAt = 0;
  let flips = 0;
  let observer: ResizeObserver;
  try {
    observer = new Observer((entries) => {
      const entry = entries[entries.length - 1];
      const width = entry ? entry.contentRect.width : target.clientWidth;
      if (!Number.isFinite(width) || width <= 0) return;
      if (last !== null && Math.abs(width - last) < 1) return;
      const now = Date.now();
      if (
        before !== null &&
        Math.abs(width - before) < 1 &&
        now - lastAt < 50
      ) {
        flips++;
        if (flips >= 3) return;
      } else flips = 0;
      before = last;
      last = width;
      lastAt = now;
      onWidth(width);
    });
    observer.observe(target);
  } catch {
    return undefined;
  }
  return (): void => {
    try {
      observer.disconnect();
    } catch {
      /* nothing left to release */
    }
  };
}
