import { html, nothing } from 'lit';
import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import type { WarVirtualScrollerRange, WarVirtualScrollerTemplateResult } from './virtual-scroller-public-types.js';
import { handleSay } from './virtual-scroller-announcements.js';
import { handleKeyOf } from './virtual-scroller-physical-offsets.js';
import { handleRangeOf } from './virtual-scroller-size-layout.js';
import { setFocus } from './virtual-scroller-focus-state.js';

/** Executes commit for WarVirtualScroller. */
export function handleCommit(host: VirtualScrollerHost, next: { picked?: Set<unknown>; all?: boolean; excluded?: Set<unknown> }, reason: string, keys: unknown[],): boolean {
  syncSelection(host);
  const source = host.modality;
  const proposed = next.all
    ? { mode: 'all', keys: [], exclusions: [...(next.excluded ?? [])] }
    : {
        mode: 'keys',
        keys: [...(next.picked ?? host.picked)],
        exclusions: [],
      };
  const limit = host.maxSelection;
  if (limit > 0 && !next.all && proposed.keys.length > limit) {
    host.send('selectionblocked', { reason, limit });
    return false;
  }
  const detail = { ...proposed, reason, source, changed: keys };
  if (!host.send('beforeselectionchange', detail, true)) return false;
  if (!host.controlledSelection) {
    host.allMode = !!next.all;
    host.excluded = next.excluded ?? new Set();
    if (!next.all) host.picked = next.picked ?? host.picked;
  }
  host.send('selectionchange', detail);
  if (reason === 'range' || reason === 'all')
    handleSay(host, 'selected', '{count} selected', {
      count: next.all ? host.getSelectedCount() : proposed.keys.length,
    });
  host.requestUpdate();
  return true;
}

/** Executes select for WarVirtualScroller. */
export function handleSelect(host: VirtualScrollerHost, key: unknown, add = false): void {
  if (host.selectionMode === 'none') return;
  syncSelection(host);
  const at = host.getIndexForKey(key);
  if (at >= 0 && !handleSelectableAt(host, at)) return;
  const next = new Set(
    add && host.selectionMode === 'multiple' ? host.picked : [],
  );
  next.add(key);
  host.anchorKey = key;
  handleCommit(host, { picked: next }, 'select', [key]);
}

/** Executes toggleSelection for WarVirtualScroller. */
export function toggleSelection(host: VirtualScrollerHost, key: unknown): void {
  if (host.selectionMode === 'none') return;
  syncSelection(host);
  const at = host.getIndexForKey(key);
  if (at >= 0 && !handleSelectableAt(host, at)) return;
  host.anchorKey = key;
  if (host.allMode) {
    const excluded = new Set(host.excluded);
    if (excluded.has(key)) excluded.delete(key);
    else excluded.add(key);
    handleCommit(host, { all: true, excluded }, 'toggle', [key]);
    return;
  }
  const next =
    host.selectionMode === 'multiple'
      ? new Set(host.picked)
      : new Set<unknown>();
  if (host.picked.has(key)) next.delete(key);
  else next.add(key);
  handleCommit(host, { picked: next }, 'toggle', [key]);
}

/** Executes selectRange for WarVirtualScroller. */
export function handleSelectRange(host: VirtualScrollerHost, from: unknown, to: unknown, add = false): void {
  if (host.selectionMode !== 'multiple') return;
  syncSelection(host);
  const a = host.getIndexForKey(from);
  const b = host.getIndexForKey(to);
  if (a < 0 || b < 0) return;
  const next = new Set(add ? host.picked : []);
  const keys: unknown[] = [];
  for (let i = Math.min(a, b); i <= Math.max(a, b); i++)
    if (handleSelectableAt(host, i)) {
      const key = handleKeyOf(host, i);
      next.add(key);
      keys.push(key);
    }
  handleCommit(host, { picked: next }, 'range', keys);
}

/** Executes selectAll for WarVirtualScroller. */
export function handleSelectAll(host: VirtualScrollerHost): void {
  if (host.selectionMode !== 'multiple') return;
  handleCommit(host, { all: true, excluded: new Set() }, 'all', []);
}

/** Executes clearSelection for WarVirtualScroller. */
export function handleClearSelection(host: VirtualScrollerHost): void {
  handleCommit(host, { picked: new Set() }, 'clear', []);
}

/** Executes orderedSelection for WarVirtualScroller. */
export function handleOrderedSelection(host: VirtualScrollerHost): unknown[] {
  const keys = [...host.picked];
  if (host.orderPolicy === 'selection') return keys;
  return keys
    .map((k) => [host.getIndexForKey(k), k] as const)
    .filter(([i]) => i >= 0)
    .sort((a, b) => a[0] - b[0])
    .map(([, k]) => k);
}

/** Executes allShown for WarVirtualScroller. */
export function handleAllShown(host: VirtualScrollerHost): boolean {
  return (
    !host.fetchRange &&
    host.totalItems <= host.renderAllThreshold &&
    (host.virtualization === 'off' ||
      (host.showAll && host.fallbackStrategy === 'render-all'))
  );
}

/** Executes shownRange for WarVirtualScroller. */
export function handleShownRange(host: VirtualScrollerHost): WarVirtualScrollerRange {
  const r = handleRangeOf(host);
  return handleAllShown(host) ? { ...r, start: 0, end: host.totalItems } : r;
}

/** Handles toggleAll callback for WarVirtualScroller. */
export function toggleAll(host: VirtualScrollerHost): void {
  host.showAll = !host.showAll;
  host.send('fallbackchange', {
    strategy: host.fallbackStrategy,
    showAll: host.showAll,
  });
  void host.updateComplete.then(() => {
    if (host.focusInside && host.focusKey !== undefined)
      void host.focusItem(host.focusKey);
  });
}

/** Executes disabledAt for WarVirtualScroller. */
export function handleDisabledAt(host: VirtualScrollerHost, index: number): boolean {
  const item = host.itemAt(index);
  return !!host.itemDisabled?.(item, index);
}

/** Executes selectableAt for WarVirtualScroller. */
export function handleSelectableAt(host: VirtualScrollerHost, index: number): boolean {
  const row = host.rows?.[index];
  if (row && row.kind !== 'item') return false;
  if (handleDisabledAt(host, index)) return false;
  return host.itemSelectable
    ? host.itemSelectable(host.itemAt(index), index)
    : true;
}

/** Executes isSelected for WarVirtualScroller. */
export function isSelected(host: VirtualScrollerHost, key: unknown): boolean {
  syncSelection(host);
  if (!host.allMode) return host.picked.has(key);
  const at = host.getIndexForKey(key);
  return at >= 0 && handleSelectableAt(host, at) && !host.excluded.has(key);
}

/** Executes syncSelection for WarVirtualScroller. */
export function syncSelection(host: VirtualScrollerHost): void {
  if (host.selectedKeys !== host.selRef) {
    host.selRef = host.selectedKeys;
    host.picked = new Set(host.selectedKeys ?? []);
    host.allMode = false;
    host.excluded = new Set();
  }
}

/** Executes getSelection for WarVirtualScroller. */
export function getSelection(host: VirtualScrollerHost): { mode: 'keys' | 'all'; keys: unknown[]; exclusions: unknown[]; } {
  syncSelection(host);
  return host.allMode
    ? { mode: 'all', keys: [], exclusions: [...host.excluded] }
    : { mode: 'keys', keys: [...host.picked], exclusions: [] };
}

/** Executes getSelectedCount for WarVirtualScroller. */
export function getSelectedCount(host: VirtualScrollerHost): number {
  syncSelection(host);
  if (!host.allMode) return host.picked.size;
  let blocked = 0;
  if (host.itemDisabled || host.itemSelectable || host.rows)
    for (let i = 0; i < host.totalItems; i++)
      if (!handleSelectableAt(host, i)) blocked++;
  return Math.max(0, host.totalItems - blocked - host.excluded.size);
}

/** Executes renderSelectAll for WarVirtualScroller. */
export function renderSelectAll(host: VirtualScrollerHost): WarVirtualScrollerTemplateResult | typeof nothing {
  if (!host.showSelectAll || host.selectionMode !== 'multiple')
    return nothing;
  const count = host.getSelectedCount();
  const state =
    count === 0 ? 'false' : count >= host.totalItems ? 'true' : 'mixed';
  return html`<div
    class="selectall"
    part="select-all"
    role="checkbox"
    tabindex="-1"
    aria-checked=${state}
    aria-label=${(host.messages?.selectAll ?? 'Select all {count} items').replace('{count}', host.totalItems.toLocaleString('en'))}
    @click=${() => (state === 'true' ? host.clearSelection() : host.selectAll())}
  >
    ${count} / ${host.totalItems}
  </div>`;
}

/** Executes select_ for WarVirtualScroller. */
export function handleSelect_(host: VirtualScrollerHost, event: MouseEvent, index: number): void {
  const key = handleKeyOf(host, index);
  setFocus(host, index);
  if (host.selectionMode === 'none' || !handleSelectableAt(host, index)) return;
  const touch = host.modality === 'touch';
  const toggle = event.ctrlKey || event.metaKey;
  if (
    host.selectionMode === 'multiple' &&
    event.shiftKey &&
    host.anchorKey !== undefined
  )
    return host.selectRange(host.anchorKey, key, toggle);
  if (
    host.selectionMode === 'multiple' &&
    (toggle || touch || host.selectionBehavior === 'toggle')
  )
    return host.toggleSelection(key);
  if (
    host.allowDeselect &&
    host.selectionMode === 'single' &&
    host.isSelected(key)
  )
    return host.toggleSelection(key);
  host.select(key);
}
