/** `setState`: applies a snapshot, all slices in one render. */
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument */
import { emitMessage } from './statesay.js';
import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import { handleStateColumns, syncStateColumns } from './statecolumns.js';
import { applyColumnRules, applyStateColumns, type WarDataViewStateColumn } from './statelayout.js';
import {
  handleStrictSlices,
  selectSlices,
  type WarDataViewState,
  type WarDataViewStateSelect,
  type WarDataViewStateSlice,
} from './state.js';

type Host = any;

/** A page asked for before the rows were there. */
const waiting = new WeakMap<object, { page: number; pageSize: number }>();

function applyPage(host: Host, value: { page: number; pageSize: number }): void {
  host.setPageSize?.(value.pageSize);
  if (dataViewFeatures.getPageInfo?.(host)?.total === 0 && value.page > 1)
    waiting.set(host, value);
  else host.goToPagerPage?.(value.page);
}

/** After a render: goes to the page a restore asked for once the rows arrive. */
export function syncStatePage(host: Host): void {
  const value = waiting.get(host);
  if (!value || !dataViewFeatures.getPageInfo?.(host)?.total) return;
  waiting.delete(host);
  host.goToPagerPage?.(value.page);
}

function applyGrouping(host: Host, value: any): void {
  const current = dataViewFeatures.getViewState?.(host);
  if (current)
    dataViewFeatures.setViewState?.(host, {
      ...current,
      groupBy: value.groupBy ?? [],
      collapsedGroups: value.collapsed ?? [],
      expandedGroups: value.expanded ?? [],
    });
}

function applyScroll(host: Host, value: any, select?: WarDataViewStateSelect): void {
  void host.updateComplete.then(() => {
    const options = select?.restoreOptions;
    if (options?.scrollStrategy === 'pixel')
      host.scrollTop = Math.max(0, Number(value.scrollTop) || 0);
    else dataViewFeatures.restoreScrollState?.(host, value);
    if (options?.restoreFocus && value.focusKey !== undefined) void applyFocus(host, value.focusKey);
  });
}

const isDrawn = (host: Host, key: unknown): boolean =>
  [...((host.shadowRoot as ShadowRoot | null)?.querySelectorAll('[data-war-row]') ?? [])].some(
    (row) => row.getAttribute('data-key') === String(key),
  );

/** Focuses the row once it is drawn; a virtual view may need a few frames, or a scroll, to draw it. */
async function applyFocus(host: Host, key: string | number): Promise<void> {
  const isListed = (host.visibleKeys() as unknown[]).includes(key);
  for (let frame = 0; isListed && !isDrawn(host, key) && frame < 5; frame++)
    await new Promise((resolve) => requestAnimationFrame(resolve));
  if (isListed && !isDrawn(host, key)) await host.scrollToItemKey?.(key);
  host.focusItem?.(key);
}

/** Columns of a snapshot, which may come from a link or a store, held to the app's rules. */
function applyOutsideColumns(host: Host, columns: unknown): void {
  if (!Array.isArray(columns)) return;
  syncStateColumns(host);
  const saved = structuredClone(columns) as WarDataViewStateColumn[];
  applyColumnRules(host, saved, host.stateOptions?.validation?.allowedColumns);
  applyStateColumns(host, saved);
  handleStateColumns(host);
}

function applySlice(
  host: Host,
  slice: WarDataViewStateSlice,
  value: any,
  select?: WarDataViewStateSelect,
): void {
  if (slice === 'layout') {
    if (value.layout) host.layout = value.layout;
    if (value.density) host.density = value.density;
    applyOutsideColumns(host, value.columns);
  } else if (slice === 'sort') host.setSort(value, 'api');
  else if (slice === 'filters') {
    host.setSearch(String(value.search ?? ''), 'api');
    host.facetState = structuredClone(value.facets ?? {});
    host.setFilterExpression(value.expression);
  } else if (slice === 'grouping') applyGrouping(host, value);
  else if (slice === 'page') applyPage(host, value);
  else if (slice === 'selection') host.selectedKeys = [...value.keys];
  else if (slice === 'scroll') applyScroll(host, value, select);
}

/** Selected keys the view does not have; unknown when the rows stay on a server. */
function getMissingKeys(host: Host, keys: unknown[]): unknown[] {
  if (host.mode === 'server' || host.paging?.load || !host.data?.length) return [];
  return keys.filter((key) => host.getItemByKey(key) === undefined);
}

/** Applies a snapshot without announcing it, as a restore from storage does. */
export function applyState(
  host: Host,
  state: WarDataViewState,
  select?: WarDataViewStateSelect,
): WarDataViewStateSlice[] {
  // A state written by hand may name its version either way, or not at all.
  const version = state?.v ?? state?.schemaVersion ?? 1;
  if (!state || typeof state !== 'object' || version !== 1) return [];
  handleStrictSlices(host, select);
  const applied: WarDataViewStateSlice[] = [];
  for (const slice of selectSlices(host, select)) {
    const value = (state as any)[slice];
    if (value === undefined) continue;
    applySlice(host, slice, value, select);
    applied.push(slice);
  }
  const missingKeys = applied.includes('selection') ? getMissingKeys(host, state.selection!.keys) : [];
  host.emit('state-restored', { state, slices: applied, ...(missingKeys.length ? { missingKeys } : {}) });
  return applied;
}

/** Applies a snapshot and says so to assistive technology. Returns the applied slices. */
export function setState(
  host: Host,
  state: WarDataViewState,
  select?: WarDataViewStateSelect,
): WarDataViewStateSlice[] {
  const applied = applyState(host, state, select);
  if (applied.length)
    emitMessage(host, 'viewRestored', 'View restored');
  return applied;
}

registerDataViewFeatures({ applyState, setState, syncStatePage });
