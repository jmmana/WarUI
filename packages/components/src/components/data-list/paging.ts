/**
 * Pure paging, windowing and scroll-state helpers for WarDataList (area A06).
 * Nothing here touches the DOM, so every rule is unit-testable.
 */

export type WarDataListPagingMode = 'none' | 'pages' | 'loadMore' | 'infinite';
export type WarDataListScrollAlign = 'start' | 'center' | 'end' | 'auto';
export interface WarDataListScrollOptions {
  align?: WarDataListScrollAlign;
  behavior?: ScrollBehavior;
  offset?: number;
  highlight?: boolean;
}

export function pageCount(total: number, pageSize: number): number {
  if (!(pageSize > 0) || !(total > 0)) return 1;
  return Math.max(1, Math.ceil(total / pageSize));
}

/** Clamps a 1-based page number into the valid range. */
export function clampPage(
  page: number,
  total: number,
  pageSize: number,
): number {
  const count = pageCount(total, pageSize);
  if (!Number.isFinite(page)) return 1;
  return Math.min(count, Math.max(1, Math.trunc(page)));
}

export function pageSlice<T>(
  items: readonly T[],
  page: number,
  pageSize: number,
): T[] {
  if (!(pageSize > 0)) return [...items];
  const current = clampPage(page, items.length, pageSize);
  return items.slice((current - 1) * pageSize, current * pageSize);
}

export interface WarDataListPagerButton {
  type: 'page' | 'ellipsis';
  page?: number;
  current?: boolean;
}

/** Page buttons with ellipses, always showing first, last and a window around the current page. */
export function pagerButtons(
  current: number,
  count: number,
  maxButtons = 7,
): WarDataListPagerButton[] {
  const max = Math.max(5, Math.trunc(maxButtons));
  const page = (n: number): WarDataListPagerButton => ({
    type: 'page',
    page: n,
    current: n === current,
  });
  if (count <= max) return Array.from({ length: count }, (_, i) => page(i + 1));
  const window = max - 4;
  const lowest = 3;
  const highest = count - 1 - window;
  const start = Math.min(
    highest,
    Math.max(lowest, current - Math.floor(window / 2)),
  );
  const end = start + window - 1;
  const out: WarDataListPagerButton[] = [page(1)];
  out.push(start > 3 ? { type: 'ellipsis' } : page(2));
  for (let n = start; n <= end; n++) out.push(page(n));
  out.push(end < count - 2 ? { type: 'ellipsis' } : page(count - 1));
  out.push(page(count));
  return out;
}

export interface WarDataListRangeSummary {
  from: number;
  to: number;
  total: number;
}

export function rangeSummary(
  page: number,
  pageSize: number,
  total: number,
): WarDataListRangeSummary {
  if (!(total > 0)) return { from: 0, to: 0, total: 0 };
  const from = (page - 1) * pageSize + 1;
  return { from, to: Math.min(total, page * pageSize), total };
}

export function formatRangeSummary(
  summary: WarDataListRangeSummary,
  pattern = '{from}-{to} of {total}',
  locale?: string,
): string {
  const format = new Intl.NumberFormat(locale);
  return pattern
    .replace('{from}', format.format(summary.from))
    .replace('{to}', format.format(summary.to))
    .replace('{total}', format.format(summary.total));
}

/** Page size that keeps the first visible item on screen when the size changes. */
export function pageForFirstItem(
  firstIndex: number,
  newPageSize: number,
): number {
  return newPageSize > 0
    ? Math.floor(Math.max(0, firstIndex) / newPageSize) + 1
    : 1;
}

// ------------------------------------------------------------------ cursors

export interface WarDataListCursorHistory {
  cursors: unknown[];
  index: number;
}

export function cursorStart(): WarDataListCursorHistory {
  return { cursors: [undefined], index: 0 };
}

export function cursorForward(
  history: WarDataListCursorHistory,
  next: unknown,
): WarDataListCursorHistory {
  if (next === undefined || next === null) return history;
  const cursors = history.cursors.slice(0, history.index + 1);
  cursors.push(next);
  return { cursors, index: cursors.length - 1 };
}

export function cursorBackward(
  history: WarDataListCursorHistory,
): WarDataListCursorHistory {
  return { cursors: history.cursors, index: Math.max(0, history.index - 1) };
}

export function currentCursor(history: WarDataListCursorHistory): unknown {
  return history.cursors[history.index];
}

// ---------------------------------------------------------------- windowing

export interface WarDataListWindowOptions {
  count: number;
  /** Fixed height or a function returning the height of an index. */
  itemHeight: number | ((index: number) => number);
  viewportHeight: number;
  scrollTop: number;
  overscan?: number;
  overscanUnit?: 'items' | 'px';
  overscanForward?: number;
  overscanBackward?: number;
  /** Largest scroll height the host can render; larger totals are scaled. */
  maxScrollHeight?: number;
  direction?: 'forward' | 'backward';
}

export interface WarDataListWindow {
  start: number;
  end: number;
  offsetTop: number;
  totalHeight: number;
  /** Virtual-to-real scale factor (1 unless totalHeight exceeds maxScrollHeight). */
  scale: number;
  visibleStart: number;
  visibleEnd: number;
}

/** Prefix sums so variable heights resolve with a binary search. */
export function heightIndex(
  count: number,
  height: number | ((index: number) => number),
): Float64Array {
  const offsets = new Float64Array(count + 1);
  for (let i = 0; i < count; i++)
    offsets[i + 1] =
      offsets[i]! +
      Math.max(0, typeof height === 'number' ? height : height(i));
  return offsets;
}

function indexAt(offsets: Float64Array, position: number): number {
  let low = 0;
  let high = offsets.length - 2;
  if (high < 0) return 0;
  while (low < high) {
    const mid = (low + high + 1) >> 1;
    if (offsets[mid]! <= position) low = mid;
    else high = mid - 1;
  }
  return low;
}

export function computeWindow(
  options: WarDataListWindowOptions,
  offsets?: Float64Array,
): WarDataListWindow {
  const count = Math.max(0, options.count);
  if (count === 0)
    return {
      start: 0,
      end: 0,
      offsetTop: 0,
      totalHeight: 0,
      scale: 1,
      visibleStart: 0,
      visibleEnd: 0,
    };
  const table = offsets ?? heightIndex(count, options.itemHeight);
  const totalHeight = table[count]!;
  let scale = 1;
  if (options.maxScrollHeight && totalHeight > options.maxScrollHeight)
    scale = totalHeight / options.maxScrollHeight;
  const realTop = Math.min(
    Math.max(0, options.scrollTop) * scale,
    Math.max(0, totalHeight - options.viewportHeight),
  );
  const visibleStart = indexAt(table, realTop);
  const visibleEnd = Math.min(
    count,
    indexAt(table, realTop + options.viewportHeight) + 1,
  );
  const unit = options.overscanUnit ?? 'items';
  const base = options.overscan ?? 3;
  const forward = options.overscanForward ?? base;
  const backward = options.overscanBackward ?? base;
  let before = options.direction === 'forward' ? backward : forward;
  let after = options.direction === 'forward' ? forward : backward;
  if (options.direction === undefined) {
    before = base;
    after = base;
  }
  let start = visibleStart;
  let end = visibleEnd;
  if (unit === 'items') {
    start = Math.max(0, visibleStart - before);
    end = Math.min(count, visibleEnd + after);
  } else {
    start = indexAt(table, Math.max(0, realTop - before));
    end = Math.min(
      count,
      indexAt(table, realTop + options.viewportHeight + after) + 1,
    );
  }
  return {
    start,
    end,
    offsetTop: table[start]!,
    totalHeight,
    scale,
    visibleStart,
    visibleEnd,
  };
}

/** Scroll offset that places `index` according to the alignment. */
export function scrollOffsetFor(
  offsets: Float64Array,
  index: number,
  viewportHeight: number,
  currentTop: number,
  align: WarDataListScrollAlign = 'start',
  offset = 0,
): number {
  const last = offsets.length - 2;
  const at = Math.min(Math.max(0, index), Math.max(0, last));
  const top = offsets[at]!;
  const bottom = offsets[at + 1]!;
  const size = bottom - top;
  const max = Math.max(0, offsets[offsets.length - 1]! - viewportHeight);
  let target: number;
  switch (align) {
    case 'center':
      target = top - (viewportHeight - size) / 2;
      break;
    case 'end':
      target = bottom - viewportHeight;
      break;
    case 'auto':
      if (top < currentTop) target = top;
      else if (bottom > currentTop + viewportHeight)
        target = bottom - viewportHeight;
      else target = currentTop;
      break;
    default:
      target = top;
  }
  return Math.min(max, Math.max(0, target + offset));
}

// ------------------------------------------------------------ scroll state

export interface WarDataListScrollState {
  version: 1;
  /** Key of the first visible item, used to survive reordering. */
  anchorKey?: string | number;
  anchorIndex: number;
  /** Pixels between the anchor's top and the viewport top. */
  anchorOffset: number;
  scrollTop: number;
  page?: number;
}

export function serializeScrollState(
  state: Omit<WarDataListScrollState, 'version'>,
): string {
  return JSON.stringify({ version: 1, ...state });
}

export function parseScrollState(
  text: string | null | undefined,
): WarDataListScrollState | undefined {
  if (!text) return undefined;
  try {
    const value = JSON.parse(text) as Partial<WarDataListScrollState>;
    if (value?.version !== 1 || typeof value.scrollTop !== 'number')
      return undefined;
    return {
      version: 1,
      anchorKey: value.anchorKey,
      anchorIndex: Number(value.anchorIndex) || 0,
      anchorOffset: Number(value.anchorOffset) || 0,
      scrollTop: value.scrollTop,
      page: typeof value.page === 'number' ? value.page : undefined,
    };
  } catch {
    return undefined;
  }
}

/** Where to scroll to restore a state, preferring the anchor key over the raw offset. */
export function restoreTarget(
  state: WarDataListScrollState,
  offsets: Float64Array,
  keys: readonly (string | number)[],
): number {
  const found =
    state.anchorKey === undefined ? -1 : keys.indexOf(state.anchorKey);
  if (found >= 0) return Math.max(0, offsets[found]! + state.anchorOffset);
  return Math.max(0, Math.min(state.scrollTop, offsets[offsets.length - 1]!));
}

// ------------------------------------------------------ bottom / following

export function isAtBottom(
  scrollTop: number,
  viewportHeight: number,
  totalHeight: number,
  threshold = 1,
): boolean {
  return totalHeight - (scrollTop + viewportHeight) <= threshold;
}

export interface WarDataListFollowDecision {
  scroll: boolean;
  unseen: number;
}

/** Decides whether new items should pull the viewport down or raise the unseen counter. */
export function followDecision(
  wasAtBottom: boolean,
  added: number,
  unseen: number,
  follow: 'auto' | 'smooth' | false,
): WarDataListFollowDecision {
  if (added <= 0) return { scroll: false, unseen };
  if (follow && wasAtBottom) return { scroll: true, unseen: 0 };
  return { scroll: false, unseen: unseen + added };
}

/** Pixels to add to scrollTop so prepended items do not move what the user sees. */
export function prependCompensation(
  addedHeight: number,
  scrollTop: number,
): number {
  return scrollTop + Math.max(0, addedHeight);
}

// ---------------------------------------------------------------- url state

export interface WarDataListPagingUrlState {
  page?: number;
  pageSize?: number;
  cursor?: string;
}

export function serializePagingState(
  state: WarDataListPagingUrlState,
  names: { page?: string; pageSize?: string; cursor?: string } = {},
): string {
  const params = new URLSearchParams();
  if (state.page !== undefined && state.page > 1)
    params.set(names.page ?? 'page', String(state.page));
  if (state.pageSize !== undefined)
    params.set(names.pageSize ?? 'pageSize', String(state.pageSize));
  if (state.cursor) params.set(names.cursor ?? 'cursor', state.cursor);
  return params.toString();
}

export function parsePagingState(
  query: string,
  names: { page?: string; pageSize?: string; cursor?: string } = {},
  limits: { maxPageSize?: number; pageSizes?: number[] } = {},
): WarDataListPagingUrlState {
  const params = new URLSearchParams(
    query.startsWith('?') ? query.slice(1) : query,
  );
  const state: WarDataListPagingUrlState = {};
  const page = Number(params.get(names.page ?? 'page'));
  if (Number.isInteger(page) && page >= 1) state.page = page;
  const size = Number(params.get(names.pageSize ?? 'pageSize'));
  if (Number.isInteger(size) && size >= 1) {
    const allowed =
      (!limits.maxPageSize || size <= limits.maxPageSize) &&
      (!limits.pageSizes || limits.pageSizes.includes(size));
    if (allowed) state.pageSize = size;
  }
  const cursor = params.get(names.cursor ?? 'cursor');
  if (cursor) state.cursor = cursor;
  return state;
}

// -------------------------------------------------------------------- blocks

/** Block indexes that must be loaded for a row range. */
export function blocksForRange(
  start: number,
  end: number,
  blockSize: number,
): number[] {
  if (!(blockSize > 0) || end <= start) return [];
  const out: number[] = [];
  for (
    let b = Math.floor(start / blockSize);
    b <= Math.floor((end - 1) / blockSize);
    b++
  )
    out.push(b);
  return out;
}

/** Least-recently-used blocks to evict so at most `max` stay in memory. */
export function evictBlocks(
  loaded: readonly number[],
  keep: readonly number[],
  max: number,
): number[] {
  const keepSet = new Set(keep);
  const excess = loaded.length - Math.max(max, keep.length);
  if (excess <= 0) return [];
  return loaded.filter((b) => !keepSet.has(b)).slice(0, excess);
}

/** Pull-to-refresh distance with rubber-band resistance and a hard maximum. */
export function pullDistance(raw: number, resistance = 0.5, max = 120): number {
  if (raw <= 0) return 0;
  return Math.min(max, raw * resistance);
}
