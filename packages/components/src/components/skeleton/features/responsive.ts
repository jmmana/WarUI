import {
  parseResponsiveLines,
  resolveResponsiveLines,
} from '../skeleton-loading.js';
import type { WarSkeleton } from '../war-skeleton.js';

interface Internals {
  containerWidth: number;
}

interface Watch {
  observer?: ResizeObserver;
  onResize?: () => void;
}

const watches = new WeakMap<WarSkeleton, Watch>();

const measure = (host: WarSkeleton): number =>
  host.getBoundingClientRect?.().width ?? 0;

/** Width used to pick the `responsiveLines` breakpoint: the measured container, else the window. */
const currentWidth = (host: WarSkeleton): number => {
  const width = (host as unknown as Internals).containerWidth;
  return width > 0 ? width : (globalThis.innerWidth ?? 0);
};

/** The line count after the `responsiveLines` breakpoints apply to `base`. */
export function lines(host: WarSkeleton, base: number): number {
  const map = parseResponsiveLines(host.responsiveLines);
  return map ? resolveResponsiveLines(map, currentWidth(host), base) : base;
}

/** Observes the container size when `responsiveLines` is set; never throws without `ResizeObserver`. */
export function sync(host: WarSkeleton): void {
  const self = host as unknown as Internals;
  const wanted =
    host.isConnected &&
    parseResponsiveLines(host.responsiveLines) !== undefined;
  if (!wanted) return stop(host);
  const watch = watches.get(host);
  if (watch) return;
  const next: Watch = {};
  watches.set(host, next);
  self.containerWidth = measure(host);
  const Observer = (globalThis as { ResizeObserver?: typeof ResizeObserver })
    .ResizeObserver;
  if (typeof Observer === 'function') {
    try {
      next.observer = new Observer((entries) => {
        const width = entries[entries.length - 1]?.contentRect.width;
        if (typeof width === 'number') self.containerWidth = width;
      });
      next.observer.observe(host);
      return;
    } catch {
      next.observer = undefined;
    }
  }
  next.onResize = () => {
    self.containerWidth = measure(host);
  };
  globalThis.addEventListener?.('resize', next.onResize);
}

export function stop(host: WarSkeleton): void {
  const watch = watches.get(host);
  if (!watch) return;
  watch.observer?.disconnect();
  if (watch.onResize)
    globalThis.removeEventListener?.('resize', watch.onResize);
  watches.delete(host);
}
