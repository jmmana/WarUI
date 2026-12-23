import { snapIndexes, nearestSnap } from './carousel-layout.js';

export interface WarCarouselControllerOptions {
  count: number;
  slidesPerView?: number;
  slidesPerGroup?: number;
  loop?: boolean;
  index?: number;
  containScroll?: 'trimSnaps' | 'keepSnaps';
}

export interface WarCarouselControllerState {
  index: number;
  count: number;
  snaps: number[];
  page: number;
  canPrev: boolean;
  canNext: boolean;
  progress: number;
}

/** Reads the paging settings of the controller with their defaults. */
function resolveControllerConfig(options: WarCarouselControllerOptions) {
  return {
    perView: options.slidesPerView ?? 1,
    group: options.slidesPerGroup ?? 1,
    loop: Boolean(options.loop),
    contain: options.containScroll ?? 'trimSnaps',
  };
}

/** Computes the snap positions for the current count. */
function computeControllerSnaps(options: WarCarouselControllerOptions, count: number): number[] {
  const { perView, group, contain } = resolveControllerConfig(options);
  return snapIndexes(count, perView, group, contain);
}

/** Computes the full controller state for an index. */
function computeControllerState(
  options: WarCarouselControllerOptions,
  count: number,
  index: number,
): WarCarouselControllerState {
  const list = computeControllerSnaps(options, count);
  const page = nearestSnap(list, index);
  const { loop } = resolveControllerConfig(options);
  return {
    index,
    count,
    snaps: list,
    page,
    canPrev: loop ? count > 1 : page > 0,
    canNext: loop ? count > 1 : page < list.length - 1,
    progress: list.length > 1 ? page / (list.length - 1) : 0,
  };
}

/** Wraps (loop) or clamps a requested index into the valid snap range. */
function resolveControllerTarget(
  options: WarCarouselControllerOptions,
  count: number,
  next: number,
): number {
  const max = computeControllerSnaps(options, count).at(-1) ?? 0;
  return resolveControllerConfig(options).loop
    ? ((next % (max + 1)) + (max + 1)) % (max + 1)
    : Math.min(Math.max(0, next), max);
}

/**
 * The state engine of a carousel with no DOM: pages, wrap-around and
 * limits. The element uses it, and it can drive any other markup.
 */
export function createCarouselController(
  options: WarCarouselControllerOptions,
) {
  let { count } = options;
  let index = options.index ?? 0;
  const listeners = new Set<(state: WarCarouselControllerState) => void>();
  const state = () => computeControllerState(options, count, index);
  const set = (next: number) => {
    const target = resolveControllerTarget(options, count, next);
    if (target === index) return false;
    index = target;
    for (const listener of listeners) listener(state());
    return true;
  };
  const step = (offset: number, edge: (list: number[]) => number) => {
    const list = computeControllerSnaps(options, count);
    const { loop } = resolveControllerConfig(options);
    const to = list[nearestSnap(list, index) + offset] ?? (loop ? edge(list) : index);
    return set(to);
  };
  return {
    get state() {
      return state();
    },
    goTo: (next: number) => set(next),
    next: () => step(1, (list) => list[0] ?? 0),
    prev: () => step(-1, (list) => list.at(-1) ?? 0),
    setCount(next: number) {
      count = Math.max(0, next);
      if (index > Math.max(0, count - 1)) set(count - 1);
    },
    subscribe(listener: (state: WarCarouselControllerState) => void) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
  };
}

export type WarCarouselController = ReturnType<typeof createCarouselController>;

export const bezier = (x1: number, y1: number, x2: number, y2: number) => {
  const sample = (t: number, a: number, b: number) =>
    3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t ** 2 * b + t ** 3;
  return (x: number) => {
    let low = 0;
    let high = 1;
    for (let i = 0; i < 24; i++) {
      const mid = (low + high) / 2;
      if (sample(mid, x1, x2) < x) low = mid;
      else high = mid;
    }
    return sample((low + high) / 2, y1, y2);
  };
};

export interface WarCarouselSpring {
  stiffness?: number;
  damping?: number;
}

/**
 * An easing function from a name, a cubic-bezier list or a spring.
 * Returns null for `native`, which leaves scrolling to the browser.
 */
export function easingFunction(
  easing: string | readonly number[],
  spring: WarCarouselSpring | null,
): ((t: number) => number) | null {
  if (spring) {
    const k = spring.stiffness ?? 170;
    const c = spring.damping ?? 18;
    const w = Math.sqrt(k);
    const zeta = c / (2 * w);
    return (t) => {
      if (t <= 0) return 0;
      if (t >= 1) return 1;
      const time = t * 1.2;
      if (zeta >= 1) return 1 - (1 + w * time) * Math.exp(-w * time);
      const wd = w * Math.sqrt(1 - zeta * zeta);
      return (
        1 -
        Math.exp(-zeta * w * time) *
          (Math.cos(wd * time) + ((zeta * w) / wd) * Math.sin(wd * time))
      );
    };
  }
  if (typeof easing !== 'string' && easing.length === 4) {
    const [x1 = 0, y1 = 0, x2 = 1, y2 = 1] = easing;
    return bezier(x1, y1, x2, y2);
  }
  switch (easing) {
    case 'linear':
      return (t) => t;
    case 'ease-in':
      return bezier(0.42, 0, 1, 1);
    case 'ease-out':
      return bezier(0, 0, 0.58, 1);
    case 'ease-in-out':
      return bezier(0.42, 0, 0.58, 1);
    case 'ease':
      return bezier(0.25, 0.1, 0.25, 1);
    default:
      return null;
  }
}

/** Parses `#id-3` into a zero-based slide index. */
export function parseSlideHash(hash: string, prefix: string): number | null {
  const match = new RegExp(`^#?${prefix}-(\\d+)$`).exec(hash);
  if (!match) return null;
  return Number(match[1]) - 1;
}

/** Picks the text of a translated value for a locale, with fallbacks. */
export function localized(
  value: string | Record<string, string> | undefined,
  locale: string,
): string {
  if (value === undefined) return '';
  if (typeof value === 'string') return value;
  const base = locale.split('-')[0] ?? '';
  return (
    value[locale] ?? value[base] ?? value.en ?? Object.values(value)[0] ?? ''
  );
}

/** Slides of a virtual window: the range to render and its spacers. */
export function virtualWindow(
  count: number,
  index: number,
  perView: number,
  buffer: number,
): { from: number; to: number } {
  const from = Math.max(0, index - buffer);
  const to = Math.min(count, index + Math.ceil(perView) + buffer);
  return { from, to };
}
