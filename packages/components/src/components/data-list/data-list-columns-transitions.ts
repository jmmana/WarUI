import type { PropertyValues } from 'lit';
import { ITEM_SELECTOR,isPlaceholder } from './data-list-constants.js';
import type { DataListHost } from './data-list-host.js';
import { getLayoutStrategy,gridColumns,masonryColumns } from './layout.js';
import type { WarDataListDensity,WarDataListLayoutChange,WarDataListLayoutName,WarDataListLayoutReason } from './types.js';
import { observeItems } from './data-list-observers-focus.js';

/** Executes columns for WarDataList. */
export function columns(host: DataListHost): number {
  const layout = host.currentLayout();
  const strategy = getLayoutStrategy(layout);
  if (strategy?.measure)
    return strategy.measure(host.hostWidth, host.rows.length).columns;
  if (layout === 'masonry')
    return masonryColumns(host.hostWidth, host.masonryOptions);
  if (layout === 'grid') return gridColumns(host.hostWidth, host.gridOptions);
  return 1;
}

/** Executes storage for WarDataList. */
export function storage(host: DataListHost): | { getItem(key: string): string | null; setItem(key: string, value: string): void; } | undefined {
  if (!host.stateStorage) return undefined;
  try {
    return host.stateStorage.adapter ?? globalThis.localStorage;
  } catch {
    return undefined;
  }
}

/** Executes persist for WarDataList. */
export function setSrc(host: DataListHost): void {
  const store = storage(host);
  if (!store || !host.stateStorage) return;
  try {
    store.setItem(
      host.stateStorage.key,
      JSON.stringify({ layout: host.userLayout, density: host.userDensity }),
    );
  } catch {
    /* storage may be full or blocked */
  }
}

/** Executes restoreLayoutState for WarDataList. */
export function applyLayoutState(host: DataListHost): void {
  const store = storage(host);
  if (!store || !host.stateStorage || host.restored) return;
  host.restored = true;
  let saved: { layout?: string; density?: WarDataListDensity } = {};
  try {
    saved = JSON.parse(
      store.getItem(host.stateStorage.key) ?? '{}',
    ) as typeof saved;
  } catch {
    saved = {};
  }
  const densities = ['compact', 'comfortable', 'spacious'];
  if (typeof saved.layout === 'string' && host.layout === undefined) {
    host.layoutReason = 'restore';
    host.userLayout = saved.layout;
  }
  if (
    saved.density &&
    densities.includes(saved.density) &&
    host.density === undefined
  )
    host.userDensity = saved.density;
  host.event('stateRestored', {
    layout: host.userLayout,
    density: host.userDensity,
  });
}

/** Executes layoutWillUpdate for WarDataList. */
export function syncLayoutBeforeUpdate(host: DataListHost, changes: PropertyValues): void {
  if (changes.has('stateStorage')) {
    host.restored = false;
    applyLayoutState(host);
  }
  if (changes.has('layout') && host.hasUpdated)
    host.layoutReason = 'property';
  if (
    changes.has('layout') ||
    changes.has('density') ||
    changes.has('responsiveLayout') ||
    changes.has('masonryOptions') ||
    changes.has('gridOptions')
  ) {
    host.forceAll = true;
    host.dirty = true;
  }
}

/** Emits layoutChange when the applied layout differs from the current one. */
function syncAppliedLayout(host: DataListHost, layout: WarDataListLayoutName): void {
  if (host.appliedLayout === undefined) {
    host.appliedLayout = layout;
    return;
  }
  if (host.appliedLayout === layout) return;
  const previous = host.appliedLayout;
  host.appliedLayout = layout;
  const reason: WarDataListLayoutReason =
    host.layoutReason === 'api' ||
    host.layoutReason === 'user' ||
    host.layoutReason === 'restore'
      ? host.layoutReason
      : host.responsiveLayout &&
          host.layout === undefined &&
          host.userLayout === undefined
        ? 'responsive'
        : host.layoutReason;
  host.layoutReason = 'property';
  host.forceAll = true;
  host.dirty = true;
  host.requestUpdate();
  host.event('layoutChange', {
    previous,
    layout,
    reason,
  } satisfies WarDataListLayoutChange);
  runTransition(host, layout);
}

/** Emits densityChange when the applied density differs from the current one. */
function syncAppliedDensity(host: DataListHost): void {
  const density = host.currentDensity();
  if (host.appliedDensity === undefined) host.appliedDensity = density;
  else if (host.appliedDensity !== density) {
    const previous = host.appliedDensity;
    host.appliedDensity = density;
    host.event('densityChange', { previous, density });
  }
}

/** Emits column count and masonry completion events. */
function syncColumns(host: DataListHost, layout: WarDataListLayoutName): void {
  const columns = host.columns();
  if (layout !== 'list' && host.lastColumns !== columns) {
    const previous = host.lastColumns;
    host.lastColumns = columns;
    if (previous !== 0)
      host.event('columnCountChange', { previous, columns });
  } else if (layout === 'list') host.lastColumns = 0;
  if (layout === 'masonry')
    host.event('layoutComplete', {
      layout,
      columns,
      count: host.rows.length,
    });
}

/** Emits directionChange when the applied direction differs from the current one. */
function syncAppliedDirection(host: DataListHost): void {
  const direction = host.direction;
  if (host.appliedDirection === undefined) host.appliedDirection = direction;
  else if (host.appliedDirection !== direction) {
    const previous = host.appliedDirection;
    host.appliedDirection = direction;
    host.event('directionChange', { previous, direction });
    host.requestUpdate();
  }
}

/** Executes layoutUpdated for WarDataList. */
export function syncLayoutAfterUpdate(host: DataListHost): void {
  const layout = host.currentLayout();
  syncAppliedLayout(host, layout);
  syncAppliedDensity(host);
  syncColumns(host, layout);
  syncAppliedDirection(host);
  applyItemAttributes(host);
  observeItems(host);
}

/** Executes runTransition for WarDataList. */
export function runTransition(host: DataListHost, layout: WarDataListLayoutName): void {
  if (!host.transitions) return;
  const duration = host.transitions.duration ?? 200;
  const reduced = globalThis.matchMedia?.(
    '(prefers-reduced-motion: reduce)',
  ).matches;
  clearTimeout(host.transitionTimer);
  host.transitioning = !reduced && duration > 0;
  host.requestUpdate();
  host.transitionTimer = setTimeout(
    () => {
      host.transitioning = false;
      host.requestUpdate();
      host.event('transitionEnd', { layout });
    },
    reduced ? 0 : duration,
  );
}

/** Executes applyItemAttributes for WarDataList. */
export function applyItemAttributes(host: DataListHost): void {
  if (!host.itemAttributes && !host.itemState) return;
  for (const element of host.shadowRoot?.querySelectorAll<HTMLElement>(
    ITEM_SELECTOR,
  ) ?? []) {
    const row = host.rows[Number(element.dataset.index)];
    if (!row || isPlaceholder(row.item)) continue;
    const attributes = host.itemAttributes?.(row.item, row.index) ?? {};
    for (const [name, value] of Object.entries(attributes))
      if (!/^(on|role$|aria-setsize|aria-posinset|data-index)/i.test(name))
        element.setAttribute(name, value);
    const state = host.itemState?.(row.item, row.index);
    if (state === undefined) element.removeAttribute('data-state');
    else element.setAttribute('data-state', state);
  }
}
