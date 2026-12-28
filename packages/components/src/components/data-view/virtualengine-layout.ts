import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import { createFarWindow } from './virtualfar.js';
import { getGridWindow, type GridHost } from './virtualgrid.js';
import { syncMeasure } from './virtualmeasure.js';
import {
  type WarDataViewGridLayout,
  type WarDataViewRange,
  type WarDataViewVirtualization,
  type WarDataViewEngineWindow,
  fixedRange,
  directionalOverscan,
  gridColumns,
  stableColumns,
  gridWindow,
  navigateGrid,
  ariaRowAttributes,
} from './virtualengine-navigation.js';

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
      : (cb) => setTimeout(cb, 16);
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

/** Reports the run of a window, and adds the focused row to what it draws. */
function createReportedWindow(
  host: EngineHost,
  window: WarDataViewEngineWindow,
  count: number,
  offsetOf: (index: number) => number,
): WarDataViewEngineWindow {
  const range = { start: window.start, end: window.end };
  lastRange.set(host, range);
  notifyRange(host, range);
  if (host.virtualization?.keepFocusedRendered === false) return window;
  return createFarWindow(host, window, count, offsetOf);
}

/** Where each list was at its last drawing, and which way it was going. */
const travels = new WeakMap<object, { top: number; direction: 1 | -1 | 0 }>();

/** The rows drawn beyond the view on each side: more ahead with the directional strategy. */
function getOverscan(
  host: EngineHost,
  scrollTop: number,
): { before: number; after: number } {
  const last = travels.get(host) ?? { top: scrollTop, direction: 0 as const };
  const direction =
    scrollTop > last.top ? 1 : scrollTop < last.top ? -1 : last.direction;
  travels.set(host, { top: scrollTop, direction });
  const options = host.virtualization!;
  return directionalOverscan(
    options.overscan ?? 5,
    direction,
    options.overscanStrategy,
  );
}

/** Reports a grid window: its range now, and its {columns,rowHeight} after the drawing. */
function createReportedGrid(
  host: EngineHost,
  count: number,
  scrollTop: number,
  viewport: number,
): WarDataViewEngineWindow {
  return getGridWindow(
    host as unknown as GridHost,
    count,
    scrollTop,
    viewport,
    (window, layout) => {
      const range = { start: window.start, end: window.end };
      lastRange.set(host, range);
      notifyRange(host, range);
      queueMicrotask(() => notifyLayout(host, layout));
    },
  );
}

/** A run with the rows beyond the view added, and the space left on each side. */
function getWidened(
  run: { start: number; end: number },
  count: number,
  overscan: { before: number; after: number },
  offsetOf: (index: number) => number,
): WarDataViewEngineWindow {
  const start = Math.max(0, run.start - overscan.before);
  const end = Math.min(count, run.end + overscan.after);
  return {
    start,
    end,
    before: offsetOf(start),
    after: Math.max(0, offsetOf(count) - offsetOf(end)),
    total: count,
  };
}

/** Window for the host's rows; called while rendering a virtual list. */
export function getEngineWindow(
  host: EngineHost,
  count: number,
  scrollTop: number,
  viewport: number,
): WarDataViewEngineWindow | undefined {
  const options = host.virtualization;
  if (!options?.enabled) return undefined;
  syncMeasure(host as never);
  if ((host as { layout?: string }).layout === 'grid')
    return createReportedGrid(host, count, scrollTop, viewport);
  const overscan = getOverscan(host, scrollTop);
  if (
    typeof options.itemSize === 'function' ||
    options.itemSize === 'dynamic'
  ) {
    const offsetOf = (index: number): number =>
      dataViewFeatures.getItemOffset!(host as never, index);
    const sized = dataViewFeatures.sizedWindow?.(
      host as never,
      scrollTop,
      viewport,
      0,
    );
    if (sized) {
      const window = getWidened(sized, count, overscan, offsetOf);
      return createReportedWindow(host, window, count, offsetOf);
    }
  }
  const height =
    options.itemHeight ??
    (typeof options.itemSize === 'number' ? options.itemSize : 40);
  const offsetOf = (index: number): number => index * height;
  const run = fixedRange(count, height, scrollTop, viewport, 0);
  const window = getWidened(run, count, overscan, offsetOf);
  return createReportedWindow(host, window, count, offsetOf);
}

/** The published name. */
export const engineWindow = getEngineWindow;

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
