import { registerDataViewFeatures } from './features.js';
import type { WarDataViewA11y } from './a11ynames.js';

type Key = string | number;

interface PositionHost extends HTMLElement {
  a11y?: WarDataViewA11y;
  layout: string;
  total?: number;
  visibleKeys(): Key[];
  readonly shadowRoot: ShadowRoot | null;
}

/** Logical size: explicit totalCount, 'unknown' = -1, else remote total, else loaded count. */
export function logicalSize(host: PositionHost, loaded: number): number {
  const explicit = host.a11y?.totalCount;
  if (explicit === 'unknown') return -1;
  if (typeof explicit === 'number' && explicit >= 0) return explicit;
  return typeof host.total === 'number' ? host.total : loaded;
}

/** Numbers the header rows of the grid, which come before the data rows; answers how many there are. */
function syncHeaderRows(container: HTMLElement): number {
  const rows = [...container.querySelectorAll('[role="row"]')].filter((row) => row.querySelector('[role="columnheader"]'));
  rows.forEach((row, at) => row.setAttribute('aria-rowindex', String(at + 1)));
  return rows.length;
}

/** Sets aria-posinset/aria-setsize (list, listbox) or aria-rowindex/rowcount (grid). */
export function syncPosition(host: PositionHost): void {
  const root = host.shadowRoot;
  const container = root?.querySelector<HTMLElement>('[data-war-container]');
  if (!root || !container) return;
  const keys = host.visibleKeys();
  const size = logicalSize(host, keys.length);
  const role = container.getAttribute('role');
  const cards = host.layout === 'grid' || host.layout === 'masonry';
  const grid = role === 'grid';
  const headers = grid && !cards ? syncHeaderRows(container) : 0;
  if (grid && !cards) container.setAttribute('aria-rowcount', String(size + headers));
  const index = new Map(keys.map((key, at) => [String(key), at]));
  for (const row of root.querySelectorAll<HTMLElement>('[data-war-row]')) {
    if (row.hasAttribute('aria-level')) continue;
    const at = index.get(row.getAttribute('data-key') ?? '');
    if (at === undefined) continue;
    if (grid) {
      if (!cards) row.setAttribute('aria-rowindex', String(headers + at + 1));
      row.removeAttribute('aria-posinset');
      row.removeAttribute('aria-setsize');
    } else {
      row.setAttribute('aria-posinset', String(at + 1));
      row.setAttribute('aria-setsize', String(size));
    }
  }
}

registerDataViewFeatures({ syncPosition: syncPosition });
