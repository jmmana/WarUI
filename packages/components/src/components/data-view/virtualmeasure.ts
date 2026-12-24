/**
 * `itemSize: 'dynamic'`: the drawn rows are measured as they appear and whenever they change
 * size, so nobody has to say how tall they are. What is on screen stays where it is.
 */
import { getItemOffset, indexOf, measuredOf, type IndexHost, type Key } from './virtualoffsets-index.js';
import { measureItemHeight, remeasure } from './virtualoffsets-measure.js';

interface MeasuredHost extends IndexHost {
  scrollTop: number;
  updateComplete?: Promise<unknown>;
  emit(name: string, detail: unknown): void;
  requestUpdate(): void;
  measureItem(key: Key): number | undefined;
}

interface Watch {
  observer: ResizeObserver;
  rows: WeakSet<Element>;
  changed: Set<HTMLElement>;
  width: number;
}

const watches = new WeakMap<MeasuredHost, Watch>();

/** The height a row takes, with the space after it. */
function getRowHeight(host: MeasuredHost, row: Element): number {
  const items = host.shadowRoot?.querySelector('.items');
  const gap = Number.parseFloat(items ? getComputedStyle(items).rowGap : '') || 0;
  const height = row.getBoundingClientRect().height;
  return height > 0 ? height + gap : 0;
}

/** Measures one drawn row by its key, and returns what is now known about it. */
function measureRow(host: MeasuredHost, key: Key): number | undefined {
  const row = host.shadowRoot?.querySelector(
    `[data-war-row][data-key="${CSS.escape(String(key))}"]`,
  );
  if (row) measureItemHeight(host, key, getRowHeight(host, row));
  return measuredOf(host).get(key);
}

/** Takes the heights of the rows that changed, in one pass. */
function syncHeights(host: MeasuredHost, rows: Set<HTMLElement>): void {
  const keys = new Map<string, Key>(host.visibleKeys().map((key) => [String(key), key]));
  for (const row of rows) {
    const key = keys.get(row.dataset['key'] ?? '');
    if (row.isConnected && key !== undefined)
      measureItemHeight(host, key, getRowHeight(host, row));
  }
  rows.clear();
}

/** A new width wraps the text anew: measure again, holding the first row on screen. */
function syncWidth(host: MeasuredHost, watch: Watch): void {
  const width = host.clientWidth;
  if (width === watch.width) return;
  const isFirst = watch.width === 0;
  watch.width = width;
  if (isFirst) return;
  const first = indexOf(host).indexAt(host.scrollTop);
  const inside = host.scrollTop - getItemOffset(host, first);
  remeasure(host);
  host.scrollTop = getItemOffset(host, first) + inside;
}

function createWatch(host: MeasuredHost): Watch {
  let frame = 0;
  const watch: Watch = {
    rows: new WeakSet(),
    changed: new Set(),
    width: host.clientWidth,
    observer: new ResizeObserver((entries) => {
      for (const { target } of entries)
        if (target !== host) watch.changed.add(target as HTMLElement);
      // Measured in the next frame: redrawing inside the observer would loop.
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        syncWidth(host, watch);
        syncHeights(host, watch.changed);
      });
    }),
  };
  watch.observer.observe(host);
  // The list measures every row it has drawn: here that is the same, single, correction.
  const measure = host.measureItem.bind(host);
  host.measureItem = (key) =>
    host.virtualization?.itemSize === 'dynamic'
      ? measureRow(host, key)
      : measure(key);
  watches.set(host, watch);
  return watch;
}

/** After a drawing, watches the rows that are new to it for later changes of size. */
export function syncMeasure(host: MeasuredHost): void {
  if (typeof ResizeObserver === 'undefined') return;
  const watch = watches.get(host) ?? createWatch(host);
  void host.updateComplete?.then(() => {
    for (const row of host.shadowRoot?.querySelectorAll('[data-war-row]') ?? []) {
      if (watch.rows.has(row)) continue;
      watch.rows.add(row);
      watch.observer.observe(row, { box: 'border-box' });
    }
  });
}
