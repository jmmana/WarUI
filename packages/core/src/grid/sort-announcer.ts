import type { GridApi } from './create-grid.js';

/**
 * Announces sort changes in a polite live region (GRID-A23-F08). Headers get
 * `aria-sort` from `api.getAriaSort`. Returns a function that removes it.
 */
export function createSortAnnouncer<TRow extends object>(
  api: GridApi<TRow>,
  container: HTMLElement,
): () => void {
  const region = container.ownerDocument.createElement('div');
  region.setAttribute('role', 'status');
  region.setAttribute('aria-label', 'Sort announcement');
  container.append(region);
  const off = api.on('sortChanged', ({ sort }) => {
    const headers = new Map(
      api.getColumns().map((c) => [c.id, c.header ?? c.id]),
    );
    region.textContent = sort.length
      ? `Sorted by ${sort
          .map(
            (key) =>
              `${headers.get(key.columnId) ?? key.columnId}, ${key.direction === 'asc' ? 'ascending' : 'descending'}`,
          )
          .join(', then ')}`
      : 'Sorting removed';
  });
  return () => {
    off();
    region.remove();
  };
}
