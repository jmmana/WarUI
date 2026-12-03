/**
 * Pure paging maths for WarDataPager. Page numbers are zero-based here; the
 * component converts to and from its `pageBase`. A page size of 0 means "All".
 *
 * `@warlockcode/warui-core` has no reusable piece: its pagination is bound to
 * the grid row model (`createPagination(api)`), so these few helpers stay here.
 */

export const DEFAULT_PAGE_SIZE = 10;
export const DEFAULT_PAGE_SIZES: readonly number[] = [10, 25, 50, 0];

/** Whole number >= 0, or the fallback for NaN, infinity, negatives and non-numbers. */
export function wholeOr(value: unknown, fallback: number): number {
  const number = typeof value === 'string' ? Number(value) : value;
  return typeof number === 'number' && Number.isFinite(number) && number >= 0
    ? Math.floor(number)
    : fallback;
}

/** Number of items, or undefined when the total is unknown. */
export function totalOf(total: unknown): number | undefined {
  if (total === undefined || total === null || total === '') return undefined;
  const value = wholeOr(total, -1);
  return value < 0 ? undefined : value;
}

/** Pages needed for `total` items; undefined for an unknown total, 0 for an empty set. */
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

/** Size options with the current size included and "All" last. */
export function sizeOptions(
  sizes: readonly number[],
  current: number,
): number[] {
  const list = sizes.length ? [...sizes] : [...DEFAULT_PAGE_SIZES];
  if (!list.includes(current)) list.push(current);
  const finite = list.filter((size) => size > 0).sort((a, b) => a - b);
  return list.includes(0) ? [...finite, 0] : finite;
}
