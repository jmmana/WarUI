import type { FloatingLibrary } from './floating-loader.js';

/** Placement of a measured box next to its anchor, without any library. */
type Compute = FloatingLibrary['computePosition'];

const OPPOSITE: Record<string, string> = {
  top: 'bottom',
  bottom: 'top',
  left: 'right',
  right: 'left',
};

/** The gap asked for by the `offset` entry of the middleware list. */
function getGap(options: Parameters<Compute>[2]): number {
  const entry = options?.middleware?.find((item) => item && item.name === 'offset');
  const value = (entry || undefined)?.options as number | { mainAxis?: number } | undefined;
  return (typeof value === 'number' ? value : value?.mainAxis) ?? 4;
}

/** Keeps a coordinate so that a box of `size` stays inside `limit`. */
const computeInside = (value: number, size: number, limit: number) =>
  Math.max(0, Math.min(value, limit - size));

/** The coordinate along the anchor's edge for `start`, `end` or centred alignment. */
function computeAlignedStart(align: string | undefined, from: number, length: number, size: number): number {
  if (align === 'start') return from;
  return align === 'end' ? from + length - size : from + (length - size) / 2;
}

/** Puts the box on the asked side, or the opposite one when only that one fits. */
const computeFallbackPosition: Compute = (reference, floating, options) => {
  const anchor = reference.getBoundingClientRect();
  const element = floating;
  const view = element.ownerDocument.defaultView;
  const limit = { x: view?.innerWidth ?? Infinity, y: view?.innerHeight ?? Infinity };
  const width = element.offsetWidth;
  const height = Math.min(element.offsetHeight, limit.y);
  if (element.offsetHeight > limit.y) element.style.maxBlockSize = `${limit.y}px`;
  const [wanted = 'bottom', align] = (options?.placement ?? 'bottom').split('-');
  const gap = getGap(options);
  const room: Record<string, boolean> = {
    top: anchor.top - gap - height >= 0,
    bottom: anchor.bottom + gap + height <= limit.y,
    left: anchor.left - gap - width >= 0,
    right: anchor.right + gap + width <= limit.x,
  };
  const side = !room[wanted] && room[OPPOSITE[wanted]!] ? OPPOSITE[wanted]! : wanted;
  const isVertical = side === 'top' || side === 'bottom';
  const x = isVertical
    ? computeAlignedStart(align, anchor.left, anchor.width, width)
    : side === 'left' ? anchor.left - gap - width : anchor.right + gap;
  const y = isVertical
    ? side === 'top' ? anchor.top - gap - height : anchor.bottom + gap
    : computeAlignedStart(align, anchor.top, anchor.height, height);
  return Promise.resolve({
    x: computeInside(x, width, limit.x),
    y: computeInside(y, height, limit.y),
    placement: (align ? `${side}-${align}` : side) as 'bottom',
    strategy: 'fixed',
    middlewareData: {},
  });
};

/** Follows scrolling and resizing, the two things that move an anchor most. */
const syncFallback: FloatingLibrary['autoUpdate'] = (reference, floating, update) => {
  const view = (floating as HTMLElement).ownerDocument.defaultView;
  view?.addEventListener('scroll', update, true);
  view?.addEventListener('resize', update);
  update();
  return () => {
    view?.removeEventListener('scroll', update, true);
    view?.removeEventListener('resize', update);
  };
};

/** A middleware that only records its options. */
const createMiddlewareStub = (name: string) => (options?: unknown) => ({
  name,
  options,
  fn: () => ({}),
});

/** Stands in for Floating UI when it cannot be downloaded: usable, without collision handling. */
export const fallbackLibrary = {
  computePosition: computeFallbackPosition,
  autoUpdate: syncFallback,
  offset: createMiddlewareStub('offset'),
  flip: createMiddlewareStub('flip'),
  shift: createMiddlewareStub('shift'),
  size: createMiddlewareStub('size'),
  arrow: createMiddlewareStub('arrow'),
  hide: createMiddlewareStub('hide'),
  limitShift: () => ({}),
  detectOverflow: () => Promise.resolve({ top: 0, bottom: 0, left: 0, right: 0 }),
  platform: {},
} as unknown as FloatingLibrary;
