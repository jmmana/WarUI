/**
 * A virtual card grid: each line of cards is one virtual row. The number of columns is the
 * one on screen (`columns`, or what the container width allows in a responsive mode).
 */
import { createFarWindow } from './virtualfar.js';
import {
  anchorScrollTop,
  gridWindow,
  type WarDataViewEngineWindow,
  type WarDataViewGridLayout,
  type WarDataViewVirtualization,
} from './virtualengine-navigation.js';

export interface GridHost extends HTMLElement {
  virtualization?: WarDataViewVirtualization;
  gridColumns: number;
  updateComplete?: Promise<unknown>;
  emit(name: string, detail: unknown): void;
}

/** The space between two lines of cards, in px. */
function getRowGap(host: GridHost): number {
  const items = host.shadowRoot?.querySelector('.items');
  return (
    Number.parseFloat(items ? getComputedStyle(items).rowGap : '16') || 0
  );
}

/** The first card on screen at the last drawing, and the columns it had. */
const anchors = new WeakMap<object, { columns: number; first: number }>();

/** After a change of columns, keeps the first card that was on screen in view. */
function getAnchoredTop(
  host: GridHost,
  columns: number,
  rowHeight: number,
  scrollTop: number,
): number {
  const last = anchors.get(host);
  if (!last || last.columns === columns) {
    const first = Math.floor(scrollTop / rowHeight) * columns;
    anchors.set(host, { columns, first });
    return scrollTop;
  }
  const top = anchorScrollTop(last.first, columns, rowHeight);
  anchors.set(host, { columns, first: last.first });
  void host.updateComplete?.then(() => {
    host.scrollTop = top;
  });
  return top;
}

/** Window of a card grid, in whole lines of cards. */
export function getGridWindow(
  host: GridHost,
  count: number,
  scrollTop: number,
  viewport: number,
  report: (
    window: WarDataViewEngineWindow,
    layout: WarDataViewGridLayout,
  ) => void,
): WarDataViewEngineWindow {
  const options = host.virtualization!;
  const columns = Math.max(1, Math.floor(host.gridColumns) || 1);
  const height =
    options.itemHeight ??
    (typeof options.itemSize === 'number' ? options.itemSize : 200);
  const rowHeight = height + getRowGap(host);
  const top = getAnchoredTop(host, columns, rowHeight, scrollTop);
  const window = gridWindow(
    count,
    columns,
    rowHeight,
    top,
    viewport,
    options.overscan ?? 2,
  );
  report(window, { columns, rowHeight, rows: Math.ceil(count / columns) });
  if (options.keepFocusedRendered === false) return window;
  const offsetOf = (index: number): number =>
    Math.ceil(index / columns) * rowHeight;
  return createFarWindow(host, window, count, offsetOf, columns);
}
