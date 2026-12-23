import { ITEM_SELECTOR } from './data-list-constants.js';
import type { DataListHost } from './data-list-host.js';
import type { WarDataListKey } from './types.js';
import { applyCommitSelection } from './data-list-selection-commit.js';
import { selectableRow } from './data-list-selection-render.js';

/** Executes observeItems for WarDataList. */
export function observeItems(host: DataListHost): void {
  if (typeof ResizeObserver === 'undefined') return;
  host.resizer ??= new ResizeObserver((entries) => {
    let changed = false;
    for (const entry of entries) {
      const element = entry.target as HTMLElement;
      const row = host.rows[Number(element.dataset.index)];
      if (!row) continue;
      const size = Math.round(entry.contentRect.height);
      const previous = host.sizes.get(row.key);
      if (previous === size) continue;
      host.sizes.set(row.key, size);
      changed = true;
      if (previous !== undefined)
        host.event('itemResized', {
          key: row.key,
          index: row.index,
          size,
          previous,
        });
    }
    if (changed && host.currentLayout() === 'masonry') host.requestUpdate();
  });
  host.resizer.disconnect();
  for (const element of host.shadowRoot?.querySelectorAll(ITEM_SELECTOR) ??
    [])
    host.resizer.observe(element);
}

/** Executes remeasure for WarDataList. */
export function remeasure(host: DataListHost): void {
  for (const element of host.shadowRoot?.querySelectorAll<HTMLElement>(
    ITEM_SELECTOR,
  ) ?? []) {
    const row = host.rows[Number(element.dataset.index)];
    if (!row) continue;
    const size = Math.round(element.getBoundingClientRect().height);
    const previous = host.sizes.get(row.key);
    host.sizes.set(row.key, size);
    if (previous !== size)
      host.event('itemResized', {
        key: row.key,
        index: row.index,
        size,
        previous,
      });
  }
  if (host.currentLayout() === 'masonry') host.requestUpdate();
}

/** Executes followFocus for WarDataList. */
export function syncFollowFocus(host: DataListHost, index: number): void {
  const row = host.rows[index];
  if (
    host.selectionFollowsFocus &&
    row &&
    selectableRow(host, row) &&
    !host.isSelected(row.key)
  ) {
    host.anchorKey = row.key;
    applyCommitSelection(host, [row.key], 'focus', 'user');
  }
}

/** Executes focusIndex for WarDataList. */
export function focusIndex(host: DataListHost, index: number): void {
  syncFollowFocus(host, index);
  if (host.virtualize && !host.rangeMode)
    host.viewportStart = Math.max(
      0,
      index - Math.floor(host.viewportCount / 2),
    );
  void host.updateComplete.then(() =>
    host.shadowRoot
      ?.querySelector<HTMLElement>(`[data-index="${index}"]`)
      ?.focus(),
  );
}

/** Executes focusItem for WarDataList. */
export function focusItem(host: DataListHost, key: WarDataListKey): boolean {
  const index = host.rows.findIndex((row) => row.key === key);
  if (index < 0) return false;
  focusIndex(host, index);
  return true;
}
