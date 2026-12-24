/** A comparator of the application that throws does not take the grid down. */
import type { WarPropertyGrid } from './war-property-grid.js';

const reported = new WeakSet<object>();

/** Sends `war-sort-error` once for each comparator that throws. */
function handleSortError(
  host: WarPropertyGrid,
  source: object,
  error: unknown,
): void {
  if (reported.has(source)) return;
  reported.add(source);
  const event = new CustomEvent('war-sort-error', {
    detail: { error },
    bubbles: true,
    composed: true,
  });
  // Rows are sorted while the grid draws.
  queueMicrotask(() => host.dispatchEvent(event));
}

/** A sorted copy of `items`; `items` itself when `compare` throws. */
export function getSortedSafely<Item>(
  host: WarPropertyGrid,
  source: object,
  items: Item[],
  compare: (a: Item, b: Item) => number,
): Item[] {
  try {
    return [...items].sort(compare);
  } catch (error) {
    handleSortError(host, source, error);
    return items;
  }
}
