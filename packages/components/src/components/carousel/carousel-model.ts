/** Number of slides in view; `auto` lets every slide keep its own width. */
export type WarCarouselSlidesPerView = number | 'auto';

export type WarCarouselAlign = 'start' | 'center' | 'end';
export type WarCarouselEffect =
  'slide' | 'fade' | 'coverflow' | 'cards-stack' | 'scale';
export type WarCarouselCause =
  | 'api'
  | 'button'
  | 'keyboard'
  | 'drag'
  | 'scroll'
  | 'autoplay'
  | 'pagination'
  | 'click'
  | 'focus'
  | 'sync'
  | 'hash'
  | 'wheel'
  | 'scrollbar';

/** Layout values a breakpoint may change. */
export interface WarCarouselBreakpoint {
  slidesPerView?: WarCarouselSlidesPerView;
  gap?: number;
  rows?: number;
  slidesPerGroup?: number;
}

export interface WarCarouselItem {
  id?: string;
  src?: string;
  alt?: string;
  caption?: string | Record<string, string>;
  html?: string;
  [key: string]: unknown;
}

export interface WarCarouselLayout {
  slidesPerView: WarCarouselSlidesPerView;
  gap: number;
  rows: number;
  slidesPerGroup: number;
}

/** Applies the largest breakpoint whose minimum width fits the container. */
export function resolveLayout(
  base: WarCarouselLayout,
  breakpoints: Readonly<Record<string, WarCarouselBreakpoint>> | null,
  width: number,
): WarCarouselLayout {
  const layout = { ...base };
  if (!breakpoints) return layout;
  const keys = Object.keys(breakpoints)
    .map(Number)
    .filter((key) => Number.isFinite(key) && key <= width)
    .sort((a, b) => a - b);
  for (const key of keys) Object.assign(layout, breakpoints[String(key)]);
  return layout;
}

/** A usable number of slides in view: never below one. */
export function cleanPerView(
  value: WarCarouselSlidesPerView,
): WarCarouselSlidesPerView {
  if (value === 'auto') return value;
  const number = Number(value);
  return Number.isFinite(number) && number >= 1 ? number : 1;
}

/** Pixel size of one slide, with no rounding drift. */
export function slideSize(
  viewport: number,
  perView: number,
  gap: number,
): number {
  const gaps = Math.max(0, Math.ceil(perView) - 1);
  return Math.max(0, (viewport - gap * gaps) / perView);
}

/**
 * The slide indexes a carousel can stop at. `trimSnaps` stops before the
 * track would show empty space; `keepSnaps` keeps every group start.
 */
export function snapIndexes(
  count: number,
  perView: number,
  perGroup: number,
  containScroll: 'trimSnaps' | 'keepSnaps',
): number[] {
  if (count <= 0) return [];
  const group = Math.max(1, Math.floor(perGroup));
  const last =
    containScroll === 'trimSnaps'
      ? Math.max(0, count - Math.ceil(perView))
      : count - 1;
  const snaps: number[] = [];
  for (let index = 0; index < last; index += group) snaps.push(index);
  snaps.push(last);
  return snaps;
}

/** The snap that is closest to a slide index. */
export function nearestSnap(snaps: readonly number[], index: number): number {
  let best = 0;
  for (let i = 0; i < snaps.length; i++)
    if (Math.abs(snaps[i]! - index) < Math.abs(snaps[best]! - index)) best = i;
  return best;
}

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
  const config = () => ({
    perView: options.slidesPerView ?? 1,
    group: options.slidesPerGroup ?? 1,
    loop: Boolean(options.loop),
    contain: options.containScroll ?? 'trimSnaps',
  });
  const snaps = () => {
    const { perView, group, contain } = config();
    return snapIndexes(count, perView, group, contain);
  };
  const state = (): WarCarouselControllerState => {
    const list = snaps();
    const page = nearestSnap(list, index);
    const { loop } = config();
    return {
      index,
      count,
      snaps: list,
      page,
      canPrev: loop ? count > 1 : page > 0,
      canNext: loop ? count > 1 : page < list.length - 1,
      progress: list.length > 1 ? page / (list.length - 1) : 0,
    };
  };
  const set = (next: number) => {
    const list = snaps();
    const { loop } = config();
    const max = list.at(-1) ?? 0;
    const target = loop
      ? ((next % (max + 1)) + (max + 1)) % (max + 1)
      : Math.min(Math.max(0, next), max);
    if (target === index) return false;
    index = target;
    for (const listener of listeners) listener(state());
    return true;
  };
  return {
    get state() {
      return state();
    },
    goTo: (next: number) => set(next),
    next: () => {
      const list = snaps();
      const page = nearestSnap(list, index);
      const { loop } = config();
      const to = list[page + 1] ?? (loop ? (list[0] ?? 0) : index);
      return set(to);
    },
    prev: () => {
      const list = snaps();
      const page = nearestSnap(list, index);
      const { loop } = config();
      const to = list[page - 1] ?? (loop ? (list.at(-1) ?? 0) : index);
      return set(to);
    },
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

const bezier = (x1: number, y1: number, x2: number, y2: number) => {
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
