import { dataViewFeatures, registerDataViewFeatures } from './features.js';

export interface WarDataViewVirtualization {
  enabled?: boolean;
  itemHeight?: number;
  overscan?: number;
  /** Number: fixed. Function: known per item. 'dynamic': measured. */
  keepFocusedRendered?: boolean;
  overscanStrategy?: 'fixed' | 'directional';
  itemSize?: number | 'dynamic' | ((index: number, item: unknown) => number);
  estimatedItemSize?: number;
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

/** Overscan before and after the window, larger in the scroll direction. */
export function directionalOverscan(
  overscan: number,
  direction: 1 | -1 | 0,
  strategy: 'fixed' | 'directional' = 'fixed',
): { before: number; after: number } {
  if (strategy === 'fixed' || direction === 0)
    return { before: overscan, after: overscan };
  const big = overscan * 2;
  const small = Math.max(1, Math.floor(overscan / 2));
  return direction === 1
    ? { before: small, after: big }
    : { before: big, after: small };
}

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

export interface WarDataViewGridOptions {
  minItemWidth?: number;
  gap?: number;
  columns?: 'auto' | number;
}

export interface WarDataViewGridLayout {
  columns: number;
  rowHeight: number;
  rows: number;
}

/** Column count: floor((width+gap)/(minItemWidth+gap)), at least 1. */
export function gridColumns(
  width: number,
  grid: WarDataViewGridOptions,
): number {
  if (typeof grid.columns === 'number')
    return Math.max(1, Math.floor(grid.columns));
  const gap = grid.gap ?? 12;
  const min = Math.max(1, grid.minItemWidth ?? 180);
  return Math.max(1, Math.floor((width + gap) / (min + gap)));
}

/**
 * Column count with oscillation protection: when a scrollbar appeared after
 * the previous measure, the narrower width is kept so the count cannot flip.
 */
export function stableColumns(
  width: number,
  grid: WarDataViewGridOptions,
  previous?: { columns: number; width: number },
): number {
  const next = gridColumns(width, grid);
  if (!previous || next === previous.columns) return next;
  const narrowed = gridColumns(Math.min(width, previous.width), grid);
  // A grow that only fits without the scrollbar would flip back: stay put.
  if (next > previous.columns && width - previous.width < 24)
    return previous.columns;
  return narrowed === next ? next : Math.min(next, previous.columns);
}

/** Window of visual rows (each holding `columns` items) for the viewport. */
export function gridWindow(
  count: number,
  columns: number,
  rowHeight: number,
  scrollTop: number,
  viewport: number,
  overscan: number,
): WarDataViewEngineWindow {
  const rows = Math.ceil(count / columns);
  const w = fixedRange(rows, rowHeight, scrollTop, viewport, overscan);
  return {
    start: w.start * columns,
    end: Math.min(count, w.end * columns),
    before: w.before,
    after: w.after,
    total: count,
  };
}

/** Index of the first visible item, kept in view after the column count changes. */
export function anchorScrollTop(
  firstIndex: number,
  columns: number,
  rowHeight: number,
): number {
  return Math.floor(firstIndex / columns) * rowHeight;
}

/** 2D arrow, Home/End and page navigation inside a card grid. */
export function navigateGrid(
  index: number,
  key: string,
  columns: number,
  count: number,
  pageRows = 5,
): number {
  const last = count - 1;
  const clamp = (n: number): number => Math.max(0, Math.min(last, n));
  switch (key) {
    case 'ArrowRight':
      return clamp(index + 1);
    case 'ArrowLeft':
      return clamp(index - 1);
    case 'ArrowDown':
      return index + columns > last ? index : index + columns;
    case 'ArrowUp':
      return index - columns < 0 ? index : index - columns;
    case 'Home':
      return index - (index % columns);
    case 'End':
      return clamp(index - (index % columns) + columns - 1);
    case 'PageDown':
      return clamp(index + columns * pageRows);
    case 'PageUp':
      return clamp(index - columns * pageRows);
    default:
      return index;
  }
}

/** Reports {columns,rowHeight} only when it changed. */
export function notifyLayout(
  host: EngineHost,
  layout: WarDataViewGridLayout,
): boolean {
  const signature = `${layout.columns}:${layout.rowHeight}`;
  if (lastLayout.get(host) === signature) return false;
  lastLayout.set(host, signature);
  host.emit('layout-change', layout);
  return true;
}
const lastLayout = new WeakMap<object, string>();

export interface WarDataViewColumnWindow {
  /** Absolute indices to render: pinned first, then the visible range. */
  indices: number[];
  /** Spacer before and after the scrolling columns, in px. */
  before: number;
  after: number;
  start: number;
  end: number;
}

/** Visible column range from cumulative widths; pinned columns always render. */
export function columnWindow(
  widths: number[],
  pinned: number[],
  scrollLeft: number,
  viewport: number,
  overscan: number,
): WarDataViewColumnWindow {
  const pinSet = new Set(pinned);
  const scrolling = widths.map((_, i) => i).filter((i) => !pinSet.has(i));
  const pinnedWidth = pinned.reduce((n, i) => n + (widths[i] ?? 0), 0);
  const room = Math.max(0, viewport - pinnedWidth);
  const offsets: number[] = [];
  let sum = 0;
  for (const i of scrolling) {
    offsets.push(sum);
    sum += widths[i]!;
  }
  let first = scrolling.length;
  for (let k = 0; k < scrolling.length; k++)
    if (offsets[k]! + widths[scrolling[k]!]! > scrollLeft) {
      first = k;
      break;
    }
  let last = first;
  while (last < scrolling.length && offsets[last]! < scrollLeft + room) last++;
  const start = Math.max(0, first - overscan);
  const end = Math.min(scrolling.length, last + overscan);
  const before = start < scrolling.length ? offsets[start]! : sum;
  const shownWidth = scrolling
    .slice(start, end)
    .reduce((n, i) => n + widths[i]!, 0);
  return {
    indices: [...pinned, ...scrolling.slice(start, end)],
    before,
    after: Math.max(0, sum - before - shownWidth),
    start,
    end,
  };
}

/** ARIA column attributes using absolute positions. */
export const ariaColumnAttributes = (
  index: number,
  count: number,
): Record<string, string> => ({
  'aria-colindex': String(index + 1),
  'aria-colcount': String(count),
});

/** Reports the visible column range only when it changes. */
export function notifyColumnRange(
  host: EngineHost,
  range: WarDataViewRange,
): boolean {
  const signature = `${range.start}:${range.end}`;
  if (lastColumns.get(host) === signature) return false;
  lastColumns.set(host, signature);
  host.emit('visible-column-range-change', range);
  return true;
}
const lastColumns = new WeakMap<object, string>();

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

function retain<T extends WarDataViewRange>(
  host: EngineHost,
  window: T,
): WarDataViewRange {
  const keep = host.virtualization?.keepFocusedRendered !== false;
  const index = dataViewFeatures.focusedIndexOf?.(host);
  const active = (host.shadowRoot?.activeElement ?? null) !== null;
  if (!keep || index === undefined || !active) return window;
  return dataViewFeatures.retainFocused!(window, index, true);
}

/** Window for the host's rows; called while rendering a virtual list. */
export function engineWindow(
  host: EngineHost,
  count: number,
  scrollTop: number,
  viewport: number,
): WarDataViewEngineWindow | undefined {
  const options = host.virtualization;
  if (!options?.enabled) return undefined;
  if (
    typeof options.itemSize === 'function' ||
    options.itemSize === 'dynamic'
  ) {
    const sized = dataViewFeatures.sizedWindow?.(
      host as never,
      scrollTop,
      viewport,
      options.overscan ?? 5,
    );
    if (sized) {
      const kept = retain(host, sized);
      Object.assign(sized, kept);
      lastRange.set(host, { start: sized.start, end: sized.end });
      notifyRange(host, { start: sized.start, end: sized.end });
      return { ...sized, total: count };
    }
  }
  const window = fixedRange(
    count,
    options.itemHeight ?? 40,
    scrollTop,
    viewport,
    options.overscan ?? 5,
  );
  const kept = retain(host, window);
  if (kept.start !== window.start || kept.end !== window.end) {
    window.start = kept.start;
    window.end = kept.end;
    window.before = kept.start * (options.itemHeight ?? 40);
    window.after = Math.max(0, (count - kept.end) * (options.itemHeight ?? 40));
  }
  lastRange.set(host, { start: window.start, end: window.end });
  notifyRange(host, { start: window.start, end: window.end });
  return window;
}

registerDataViewFeatures({
  directionalOverscan,
  columnWindow,
  ariaColumnAttributes,
  notifyColumnRange,
  gridColumns,
  stableColumns,
  gridWindow,
  navigateGrid,
  notifyLayout,
  engineWindow,
  getVisibleRange,
  ariaRowAttributes,
});
