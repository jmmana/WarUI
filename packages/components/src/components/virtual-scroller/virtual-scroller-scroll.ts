/** How a programmatic scroll ended. */
export type WarVirtualScrollerStatus =
  'completed' | 'cancelled' | 'superseded' | 'noop' | 'not-found';

/** What a programmatic scroll reports when it ends. */
export interface WarVirtualScrollerResult {
  status: WarVirtualScrollerStatus;
  index: number;
  offset: number;
  effectiveBehavior: 'instant' | 'smooth';
  corrections: number;
}

export type WarVirtualScrollerEasing =
  | 'linear'
  | 'ease-out'
  | 'ease-in-out'
  | [number, number, number, number]
  | ((t: number) => number);

/** Options of every programmatic scroll. */
export interface WarVirtualScrollerScrollOptions {
  align?: 'start' | 'center' | 'end' | 'auto';
  behavior?: 'instant' | 'smooth';
  /** Extra pixels added to the target. */
  offset?: number;
  /** Milliseconds; distance based when omitted. */
  duration?: number;
  easing?: WarVirtualScrollerEasing;
  signal?: AbortSignal;
  interruptOnUserInput?: boolean;
}

/** A place a scroll position can be saved to and read from. */
export interface WarVirtualScrollerStore {
  get(key: string): unknown;
  set(key: string, value: unknown): void;
  delete(key: string): void;
}

/** A cubic bezier easing, as in CSS. */
export function virtualScrollerBezier(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): (t: number) => number {
  const at = (a: number, b: number, t: number) =>
    3 * a * (1 - t) ** 2 * t + 3 * b * (1 - t) * t * t + t ** 3;
  return (x) => {
    if (x <= 0 || x >= 1) return Math.max(0, Math.min(1, x));
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) / 2;
      if (at(x1, x2, mid) < x) lo = mid;
      else hi = mid;
    }
    return at(y1, y2, (lo + hi) / 2);
  };
}

/** The easing function for a preset, a bezier or a function. */
export function virtualScrollerEase(
  easing: WarVirtualScrollerEasing,
): (t: number) => number {
  if (typeof easing === 'function') return easing;
  if (Array.isArray(easing)) return virtualScrollerBezier(...easing);
  if (easing === 'linear') return (t) => t;
  if (easing === 'ease-in-out') return virtualScrollerBezier(0.42, 0, 0.58, 1);
  return virtualScrollerBezier(0, 0, 0.58, 1);
}

/** The duration of a smooth scroll over a distance, kept within 150 to 600 ms. */
export function virtualScrollerDuration(distance: number): number {
  return Math.max(150, Math.min(600, Math.abs(distance) * 0.5));
}

/** Where an item goes so that it sits in the padded part of the viewport. */
export function virtualScrollerPaddedTarget(
  start: number,
  size: number,
  viewport: number,
  current: number,
  align: 'start' | 'center' | 'end' | 'auto',
  padStart: number,
  padEnd: number,
): number {
  const region = Math.max(1, viewport - padStart - padEnd);
  const mode = size > region && align !== 'end' ? 'start' : align;
  const first = current + padStart;
  const end = start + size;
  let target = start;
  if (mode === 'center') target = start - (region - size) / 2;
  else if (mode === 'end') target = end - region;
  else if (mode === 'auto') {
    if (start < first) target = start;
    else if (end > first + region) target = end - region;
    else target = first;
  }
  return target - padStart;
}

/** The default place for saved positions: bounded and forgetful. */
export function virtualScrollerMemoryStore(
  limit = 50,
): WarVirtualScrollerStore {
  const map = new Map<string, unknown>();
  return {
    get: (key) => {
      const value = map.get(key);
      if (value !== undefined) {
        map.delete(key);
        map.set(key, value);
      }
      return value;
    },
    set: (key, value) => {
      map.delete(key);
      map.set(key, value);
      while (map.size > limit) map.delete(map.keys().next().value as string);
    },
    delete: (key) => void map.delete(key),
  };
}

/** A store on top of a Storage; failures fall back to memory. */
export function virtualScrollerStorageStore(
  storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>,
  onFail: (error: unknown) => void = () => undefined,
  prefix = 'war-vs:',
): WarVirtualScrollerStore {
  const memory = virtualScrollerMemoryStore();
  return {
    get(key) {
      try {
        const raw = storage.getItem(prefix + key);
        return raw ? (JSON.parse(raw) as unknown) : memory.get(key);
      } catch (error) {
        onFail(error);
        return memory.get(key);
      }
    },
    set(key, value) {
      try {
        storage.setItem(prefix + key, JSON.stringify(value));
      } catch (error) {
        onFail(error);
        memory.set(key, value);
      }
    },
    delete(key) {
      memory.delete(key);
      try {
        storage.removeItem(prefix + key);
      } catch (error) {
        onFail(error);
      }
    },
  };
}

/** A store in the history entry, so every visit keeps its own position. */
export function virtualScrollerHistoryStore(): WarVirtualScrollerStore {
  const slot = '__warVirtualScroller';
  const read = () =>
    ((history.state as Record<string, unknown> | null)?.[slot] ?? {}) as Record<
      string,
      unknown
    >;
  return {
    get: (key) => read()[key],
    set(key, value) {
      history.replaceState(
        {
          ...(history.state as object | null),
          [slot]: { ...read(), [key]: value },
        },
        '',
      );
    },
    delete(key) {
      const next = { ...read() };
      delete next[key];
      history.replaceState(
        { ...(history.state as object | null), [slot]: next },
        '',
      );
    },
  };
}
