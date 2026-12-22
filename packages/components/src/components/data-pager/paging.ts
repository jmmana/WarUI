/**
 * Pure paging maths for WarDataPager. Page numbers are zero-based here; the
 * component converts to and from its `pageBase`. A page size of 0 means "All".
 *
 * `@warlockcode/warui-core` has no reusable piece: its pagination is bound to
 * the grid row model (`createPagination(api)`), so these few helpers stay here.
 */

export const DEFAULT_PAGE_SIZE = 10;
export const DEFAULT_PAGE_SIZES: readonly number[] = [10, 25, 50, 0];

/** Whole number >= 0, or the fallback for NaN, infinity, negatives and non-numbers. @exception default-path */
export function wholeOr(value: unknown, fallback: number): number {
  const number = typeof value === 'string' ? Number(value) : value;
  return typeof number === 'number' && Number.isFinite(number) && number >= 0
    ? Math.floor(number)
    : fallback;
}

/** Number of items, or undefined when the total is unknown. @exception default-path */
export function totalOf(total: unknown): number | undefined {
  if (total === undefined || total === null || total === '') return undefined;
  const value = wholeOr(total, -1);
  return value < 0 ? undefined : value;
}

/** Pages needed for `total` items; undefined for an unknown total, 0 for an empty set. @exception default-path */
export function pageCountOf(
  total: number | undefined,
  size: number,
): number | undefined {
  if (total === undefined) return undefined;
  if (total === 0) return 0;
  return size === 0 ? 1 : Math.ceil(total / size);
}

/** Zero-based page that still contains the item at `firstIndex` after a size change. */
export function pageKeepingItem(firstIndex: number, newSize: number): number {
  return newSize === 0 ? 0 : Math.floor(firstIndex / newSize);
}

/** Parses "10, 25, all" or an array; invalid and duplicate entries are dropped. */
export function parseSizes(value: unknown): number[] {
  const parts: unknown[] = Array.isArray(value)
    ? value
    : typeof value === 'string'
      ? value.split(',')
      : [];
  const sizes: number[] = [];
  for (const part of parts) {
    const text = typeof part === 'string' ? part.trim().toLowerCase() : part;
    const size = text === 'all' ? 0 : wholeOr(text, -1);
    if (size >= 0 && text !== '' && !sizes.includes(size)) sizes.push(size);
  }
  return sizes;
}

/** Size options with the current size included and "All" last. @exception default-path */
export function sizeOptions(
  sizes: readonly number[],
  current: number,
): number[] {
  const list = sizes.length ? [...sizes] : [...DEFAULT_PAGE_SIZES];
  if (!list.includes(current)) list.push(current);
  const finite = list.filter((size) => size > 0).sort((a, b) => a - b);
  return list.includes(0) ? [...finite, 0] : finite;
}

export type PageToken = number | 'start-gap' | 'end-gap';

/**
 * Zero-based page indexes to render as numbered buttons, with a gap marker
 * where pages are hidden. A gap that would hide a single page shows that page.
 */
export function pageTokens(
  index: number,
  count: number,
  siblings: number,
  boundary: number,
): PageToken[] {
  if (count <= 0) return [];
  const range = (from: number, to: number) =>
    Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);
  if (count <= boundary * 2 + siblings * 2 + 3) return range(0, count - 1);
  const startPages = range(0, Math.min(boundary, count) - 1);
  const endPages = range(Math.max(count - boundary, boundary), count - 1);
  const first = Math.max(
    Math.min(index - siblings, count - boundary - siblings * 2 - 2),
    boundary + 1,
  );
  const last = Math.min(
    Math.max(index + siblings, boundary + siblings * 2 + 1),
    endPages.length > 0 ? endPages[0]! - 2 : count - 2,
  );
  const tokens: PageToken[] = [...startPages];
  if (first > boundary + 1) tokens.push('start-gap');
  else if (boundary + 1 < count - boundary) tokens.push(boundary);
  tokens.push(...range(first, last));
  if (last < count - boundary - 2) tokens.push('end-gap');
  else if (count - boundary - 1 > boundary) tokens.push(count - boundary - 1);
  tokens.push(...endPages);
  return tokens.filter(
    (t, i) => typeof t === 'string' || tokens.indexOf(t) === i,
  );
}

/** Page a gap marker jumps to: one block of `2 * siblings + 1` pages. */
export function gapTarget(
  gap: 'start-gap' | 'end-gap',
  index: number,
  count: number,
  siblings: number,
): number {
  const block = siblings * 2 + 1;
  return Math.max(
    0,
    Math.min(count - 1, gap === 'start-gap' ? index - block : index + block),
  );
}

export interface Shortcut {
  key: string;
  alt: boolean;
  ctrl: boolean;
  shift: boolean;
  meta: boolean;
  action: 'first' | 'previous' | 'next' | 'last';
}

export const DEFAULT_SHORTCUTS =
  'alt+ArrowLeft:previous,alt+ArrowRight:next,alt+Home:first,alt+End:last';

/** Parses "alt+ArrowLeft:previous, ctrl+End:last"; unknown actions are dropped. */
export function parseShortcuts(value: unknown): Shortcut[] {
  const text =
    typeof value !== 'string' || value === '' || value === 'true'
      ? DEFAULT_SHORTCUTS
      : value;
  const out: Shortcut[] = [];
  for (const entry of text.split(',')) {
    const [combo, action] = entry.split(':').map((s) => s.trim());
    if (!combo || !['first', 'previous', 'next', 'last'].includes(action ?? ''))
      continue;
    const parts = combo.split('+').map((s) => s.trim());
    const key = parts.pop() ?? '';
    const mods = parts.map((s) => s.toLowerCase());
    if (!key) continue;
    out.push({
      key,
      alt: mods.includes('alt'),
      ctrl: mods.includes('ctrl'),
      shift: mods.includes('shift'),
      meta: mods.includes('meta'),
      action: action as Shortcut['action'],
    });
  }
  return out;
}

/** Small cache of loaded pages with a size limit and expiry. */
export class PageCache<T = unknown> {
  private readonly entries = new Map<string, { value: T; at: number }>();
  constructor(
    public limit = 0,
    public ttl = 0,
    private readonly now: () => number = Date.now,
  ) {}

  /**
   * @exception sync-public-contract Synchronous element member; callers: data-pager-base-accessibility-properties.ts, data-pager-perf.ts.
   */
  get size(): number {
    return this.entries.size;
  }

  /**
   * @exception sync-public-contract Synchronous element member; callers: data-pager-base-cache.ts, data-pager-base-change.ts.
   */
  get(key: string): T | undefined {
    const hit = this.entries.get(key);
    if (!hit) return undefined;
    if (this.ttl > 0 && this.now() - hit.at > this.ttl) {
      this.entries.delete(key);
      return undefined;
    }
    this.entries.delete(key);
    this.entries.set(key, hit);
    return hit.value;
  }

  /**
   * @exception sync-public-contract Synchronous element member; callers: data-pager-base-cache.ts, data-pager-base-config.ts.
   */
  set(key: string, value: T): void {
    if (this.limit <= 0) return;
    this.entries.delete(key);
    this.entries.set(key, { value, at: this.now() });
    while (this.entries.size > this.limit)
      this.entries.delete(this.entries.keys().next().value as string);
  }

  /**
   * @exception sync-public-contract Synchronous element member; callers: data-pager-base-cache.ts, war-data-pager.test.ts.
   */
  clear(): void {
    this.entries.clear();
  }
}

/** Rows of a page to render in a virtual list; indexes are page-relative, end exclusive. */
export function visibleRows(
  rows: number,
  scrollTop: number,
  rowHeight: number,
  viewport: number,
  overscan = 2,
): { start: number; end: number } {
  if (rows <= 0 || !(rowHeight > 0) || !(viewport > 0))
    return { start: 0, end: Math.max(0, rows) };
  const top = Math.max(0, scrollTop);
  const start = Math.max(0, Math.floor(top / rowHeight) - overscan);
  const end = Math.min(
    rows,
    Math.ceil((top + viewport) / rowHeight) + overscan,
  );
  return { start: Math.min(start, end), end };
}

/** Option keys accepted by the `config` property of WarDataPager. */
export const CONFIG_KEYS = [
  'pageSizes',
  'pageSize',
  'label',
  'layout',
  'variant',
  'appearance',
  'showEdges',
  'numbered',
  'jumper',
  'compact',
  'siblingCount',
  'boundaryCount',
  'summary',
] as const;
