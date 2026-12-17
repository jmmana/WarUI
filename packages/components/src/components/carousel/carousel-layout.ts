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
