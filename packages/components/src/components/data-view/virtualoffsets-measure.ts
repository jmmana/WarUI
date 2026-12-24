import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import { type Key, type IndexHost, measuredOf, indexOf, indexes, OffsetIndex, getItemOffset, resetItemSizes, sizedWindow } from './virtualoffsets-index.js';

export interface WarDataViewItemMeasured {
  key: Key;
  height: number;
  previous: number;
}


interface MeasureHost extends IndexHost {
  scrollTop: number;
  emit(name: string, detail: unknown): void;
  requestUpdate(): void;
}


/**
 * Stores a measured height by item key. When the item sits above the first
 * visible row, scrollTop is corrected so visible content does not move.
 * Returns the applied scroll correction in px.
 */
export function measureItemHeight(
  host: MeasureHost,
  key: Key,
  height: number,
): number {
  const keys = host.visibleKeys();
  const position = keys.indexOf(key);
  if (position < 0 || !(height > 0)) return 0;
  const cache = measuredOf(host);
  const index = indexOf(host);
  const previous = cache.get(key) ?? index.size(position);
  if (Math.abs(previous - height) < 1 && cache.has(key)) return 0;
  const firstVisible = index.indexAt(host.scrollTop);
  cache.set(key, height);
  const delta = index.setSize(position, height);
  let correction = 0;
  if (delta && position < firstVisible) {
    correction = delta;
    host.scrollTop += delta;
  }
  host.emit('item-measured', { key, height, previous });
  host.requestUpdate();
  return correction;
}


/** Drops cached measurements (container width change, fonts loaded). */
export function remeasure(host: MeasureHost): void {
  measuredOf(host).clear();
  indexes.delete(host);
  host.requestUpdate();
}


export const measuredCount = (host: object): number => measuredOf(host).size;


export type WarDataViewScrollAlign = 'start' | 'center' | 'end' | 'auto';


export interface WarDataViewScrollToIndexOptions {
  align?: WarDataViewScrollAlign;
  behavior?: 'instant' | 'smooth';
  /** Extra px added to the aligned position. */
  offset?: number;
  /** Space covered by sticky headers, kept clear of the target. */
  padding?: number;
  /** Move focus to the target row once the scroll settles. */
  focus?: boolean;
}


/** Scroll position that puts an item at the requested alignment. */
export function alignedScrollTop(
  index: OffsetIndex,
  target: number,
  options: WarDataViewScrollToIndexOptions,
  viewport: number,
  scrollTop: number,
): number {
  const padding = options.padding ?? 0;
  const top = index.offset(target);
  const size = index.size(target);
  const start = top - padding;
  const end = top + size - viewport;
  let align = options.align ?? 'start';
  if (align === 'auto') {
    if (top - padding >= scrollTop && top + size <= scrollTop + viewport)
      return scrollTop;
    align = top - padding < scrollTop ? 'start' : 'end';
  }
  const raw =
    align === 'center'
      ? top - (viewport - size) / 2
      : align === 'end'
        ? end
        : start;
  const max = Math.max(0, index.total() - viewport);
  return Math.max(0, Math.min(max, raw + (options.offset ?? 0)));
}


interface ScrollHost extends MeasureHost {
  clientHeight: number;
  paging?: { mode?: string; load?: unknown };
  virtual?: boolean;
  estimatedItemSize?: number;
  itemSizes?: ReadonlyMap<Key, number>;
  emit(name: string, detail: unknown): void;
}


const runs = new WeakMap<object, number>();

const frame = (): Promise<void> =>
  new Promise((resolve) =>
    typeof requestAnimationFrame === 'function'
      ? requestAnimationFrame(() => resolve())
      : setTimeout(resolve, 0),
  );


/**
 * Scrolls to an index with alignment. Resolves when the position settles;
 * a newer call interrupts an older one. Dynamic heights are corrected in a loop.
 */
export async function scrollToIndexAligned(
  host: ScrollHost,
  index: number,
  options: WarDataViewScrollToIndexOptions = {},
): Promise<void> {
  const { run, target, smooth } = await computeRun(host, index, options);
  for (let attempt = 0; attempt < 8; attempt++) {
    if (runs.get(host) !== run) return;
    const offsets = indexOf(host);
    const top = alignedScrollTop(
      offsets,
      target,
      options,
      host.clientHeight || 600,
      host.scrollTop,
    );
    if (Math.abs(top - host.scrollTop) <= 1 && attempt > 0) break;
    if (smooth && attempt === 0 && typeof host.scrollTo === 'function')
      host.scrollTo({ top, behavior: 'smooth' });
    else host.scrollTop = top;
    host.requestUpdate();
    await frame();
  }
  if (runs.get(host) !== run) return;
  if (options.focus)
    host.shadowRoot
      ?.querySelector<HTMLElement>(
        `[data-war-row][data-key="${String(host.visibleKeys()[target])}"]`,
      )
      ?.focus();
  host.emit('scroll-to-complete', { index: target });
}


registerDataViewFeatures({
  scrollToIndexAligned,
  measureItemHeight,
  remeasure,
  measuredCount,
  getItemOffset,
  resetItemSizes,
  sizedWindow,
});

/** Computes run for scrollToIndexAligned. */
async function computeRun(host: ScrollHost, index: number, options: WarDataViewScrollToIndexOptions) {
  const run = (runs.get(host) ?? 0) + 1;
  runs.set(host, run);
  let target = Math.trunc(index) || 0;
  const info = dataViewFeatures.getPageInfo?.(host as never);
  if (host.paging &&
    (!host.paging.mode || host.paging.mode === 'pager') &&
    !host.paging.load &&
    info) {
    dataViewFeatures.goToPagerPage?.(
      host as never,
      Math.floor(target / info.pageSize) + 1
    );
    target %= info.pageSize;
    await frame();
  }
  const count = host.visibleKeys().length;
  if (target < 0 || target >= count) {
    console.warn(
      `[war-data-view] scrollToIndex(${index}) is out of range 0..${count - 1}; clamped`
    );
    target = Math.max(0, Math.min(count - 1, target));
  }
  setPlainOffsets(host);
  const reduced = typeof matchMedia === 'function' &&
    matchMedia('(prefers-reduced-motion: reduce)').matches;
  const smooth = options.behavior === 'smooth' && !reduced;
  return { run, target, smooth };
}

/** Offsets of a grid drawn by rows: it is asked by item and answers with the row of the item. */
class LineOffsetIndex extends OffsetIndex {
  private readonly lines: number;

  constructor(
    private readonly count: number,
    private readonly columns: number,
    getLineSize: (line: number) => number,
  ) {
    const lines = Math.ceil(count / columns);
    super(lines, getLineSize);
    this.lines = lines;
  }

  override get length(): number {
    return this.count;
  }

  override size(index: number): number {
    return super.size(Math.floor(index / this.columns));
  }

  override offset(index: number): number {
    return super.offset(Math.floor(index / this.columns));
  }

  override total(): number {
    return super.offset(this.lines);
  }
}

/** Sets the offsets of a `virtual` list without `virtualization` to the sizes its window is drawn by. */
function setPlainOffsets(host: ScrollHost): void {
  if (!host.virtual || host.virtualization?.enabled) return;
  const keys = host.visibleKeys();
  const measured = measuredOf(host);
  const estimate = Math.max(1, host.estimatedItemSize || 48);
  const getSize = (index: number): number =>
    measured.get(keys[index]!) ?? host.itemSizes?.get(keys[index]!) ?? estimate;
  const { columns, gap } = dataViewFeatures.getGridLines?.(host as never) ?? { columns: 1, gap: 0 };
  if (columns === 1) {
    indexes.set(host, new OffsetIndex(keys.length, getSize));
    return;
  }
  // A row is as tall as its tallest tile.
  const getLineSize = (line: number): number => {
    const first = line * columns;
    const sizes = keys.slice(first, first + columns).map((_, at) => getSize(first + at));
    return Math.max(...sizes) + gap;
  };
  indexes.set(host, new LineOffsetIndex(keys.length, columns, getLineSize));
}
