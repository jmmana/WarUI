import { registerDataViewFeatures } from './features.js';

export interface WarDataViewVirtualization {
  enabled?: boolean;
  itemHeight?: number;
  overscan?: number;
}

export interface WarDataViewRange {
  start: number;
  end: number;
}

export interface WarDataViewEngineWindow extends WarDataViewRange {
  before: number;
  after: number;
  total: number;
}

/** Highest element height most browsers accept before clamping. */
export const MAX_SCROLL_HEIGHT = 16_000_000;

/** Real scroll height of a list, capped so very tall lists still scroll. */
export const scrollHeightFor = (count: number, itemHeight: number): number =>
  Math.min(count * itemHeight, MAX_SCROLL_HEIGHT);

/** Ratio between the virtual and the real scroll space (1 when not scaled). */
export const scrollScale = (count: number, itemHeight: number): number =>
  Math.max(1, (count * itemHeight) / MAX_SCROLL_HEIGHT);

/** Pure range math for fixed row heights: row i sits at i * itemHeight. */
export function fixedRange(
  count: number,
  itemHeight: number,
  scrollTop: number,
  viewport: number,
  overscan: number,
): WarDataViewEngineWindow {
  const height = Math.max(1, itemHeight);
  const scale = scrollScale(count, height);
  const top = Math.max(0, scrollTop) * scale;
  const first = Math.min(count, Math.floor(top / height));
  const visible = Math.max(0, Math.ceil(viewport / height) + 1);
  const start = Math.max(0, first - overscan);
  const end = Math.min(count, first + visible + overscan);
  return {
    start,
    end,
    before: start * height,
    after: Math.max(0, (count - end) * height),
    total: count,
  };
}

/** ARIA attributes of the rendered row at an absolute index. */
export const ariaRowAttributes = (
  index: number,
  count: number,
): Record<string, string> => ({
  'aria-rowindex': String(index + 1),
  'aria-rowcount': String(count),
});

interface EngineHost extends HTMLElement {
  virtualization?: WarDataViewVirtualization;
  emit(name: string, detail: unknown): void;
}

const pending = new WeakMap<
  object,
  { frame: number; range: WarDataViewRange }
>();
const lastReported = new WeakMap<object, string>();

/** Reports the rendered range at most once per animation frame. */
export function notifyRange(host: EngineHost, range: WarDataViewRange): void {
  const slot = pending.get(host);
  if (slot) {
    slot.range = range;
    return;
  }
  const schedule: (cb: () => void) => number =
    typeof requestAnimationFrame === 'function'
      ? requestAnimationFrame
      : (cb) => setTimeout(cb, 16) as unknown as number;
  const entry = { frame: 0, range };
  pending.set(host, entry);
  entry.frame = schedule(() => {
    pending.delete(host);
    const signature = `${entry.range.start}:${entry.range.end}`;
    if (lastReported.get(host) === signature) return;
    lastReported.set(host, signature);
    host.emit('visible-range-change', entry.range);
  });
}

const lastRange = new WeakMap<object, WarDataViewRange>();
export const getVisibleRange = (host: object): WarDataViewRange | undefined =>
  lastRange.get(host);

/** Window for the host's rows; called while rendering a virtual list. */
export function engineWindow(
  host: EngineHost,
  count: number,
  scrollTop: number,
  viewport: number,
): WarDataViewEngineWindow | undefined {
  const options = host.virtualization;
  if (!options?.enabled) return undefined;
  const window = fixedRange(
    count,
    options.itemHeight ?? 40,
    scrollTop,
    viewport,
    options.overscan ?? 5,
  );
  lastRange.set(host, { start: window.start, end: window.end });
  notifyRange(host, { start: window.start, end: window.end });
  return window;
}

registerDataViewFeatures({
  engineWindow,
  getVisibleRange,
  ariaRowAttributes,
});
