import { type TemplateResult, nothing, html } from 'lit';
import { dataViewFeatures, registerDataViewFeatures } from './features.js';
import { type SelectionHost, normalizeMode, commitSelection, initialised, lastIndex, type Key, anchors, applySelection, isSelectable, exclusives, anchorKeyOf, batchSelection } from './selection-apply.js';

/** Runs when selectionMode changes: truncates or clears, one event at most. */
export function reconcileSelectionMode(host: SelectionHost): boolean {
  const mode = normalizeMode(host.selectionMode);
  const current = host.selectedKeys;
  if (mode === 'none')
    return commitSelection(host, [], 'mode-change', 'mode-none');
  if (mode === 'single' && current.length > 1)
    return commitSelection(
      host,
      [current[current.length - 1]!],
      'mode-change',
      'mode-single',
    );
  return false;
}


/**
 * Runs after each render: applies defaultSelectedKeys once, and keeps one
 * item selected when selectionRequired is on (next item, or previous when the
 * deleted item was the last).
 */
export function syncSelection(host: SelectionHost): void {
  const options = host.selectionOptions;
  const order = host.visibleKeys();
  if (!initialised.has(host) && order.length) {
    initialised.add(host);
    if (options?.defaultSelectedKeys?.length && !host.selectedKeys.length)
      commitSelection(
        host,
        options.defaultSelectedKeys.filter((k) => order.includes(k)),
        'api',
        'default',
      );
  }
  const mode = normalizeMode(host.selectionMode);
  if (
    options?.selectionRequired &&
    (mode === 'single' || mode === 'multiple') &&
    !host.selectedKeys.some((key) => order.includes(key)) &&
    order.length
  ) {
    const at = Math.min(lastIndex.get(host) ?? 0, order.length - 1);
    commitSelection(host, [order[at]!], 'api', 'required');
  }
}


/** Sets the range anchor programmatically. */
export function setAnchorKey(host: object, key: Key | undefined): void {
  if (key === undefined) anchors.delete(host);
  else anchors.set(host, key);
}


/** 'Select {title}', or 'Select item' for an item without a title. */
function getCheckboxLabel(host: SelectionHost, key: Key): string {
  const item = host.getItemByKey?.(key) as Record<string, unknown> | undefined;
  const field = (host as { fieldMap?: { title?: unknown } }).fieldMap?.title;
  const title = item?.[typeof field === 'string' ? field : 'title'];
  return typeof title === 'string' || typeof title === 'number' ? `Select ${title}` : 'Select item';
}


/** Checkbox control of an item; clicking it toggles, shift extends a range. */
export function renderSelectionCheckbox(
  host: SelectionHost,
  key: Key,
  label = getCheckboxLabel(host, key),
): TemplateResult | typeof nothing {
  if (normalizeMode(host.selectionMode) !== 'checkbox') return nothing;
  const blocked =
    !host.selectedKeys.includes(key) && dataViewFeatures.atLimit?.(host);
  const end = host.selectionOptions?.checkboxPosition === 'end';
  return html`<span role="gridcell" style=${end ? 'order:1;margin-inline-start:auto' : nothing}
    ><input
      type="checkbox"
      ?disabled=${blocked}
      aria-disabled=${blocked ? 'true' : 'false'}
      aria-describedby=${blocked ? 'war-limit-message' : ''}
      part="selection-checkbox"
      aria-label=${label}
      .checked=${host.selectedKeys.includes(key)}
      @click=${(event: MouseEvent) => {
        event.stopPropagation();
        applySelection(host, key, event, 'checkbox');
      }}
  /></span>`;
}


const selectableKeys = (host: SelectionHost): Key[] =>
  host.visibleKeys().filter((key) => isSelectable(host, key));


export type WarDataViewSelectAllState = 'none' | 'mixed' | 'all';


/** Tri-state of the current page; non-selectable items are ignored. */
export function selectAllState(host: SelectionHost): WarDataViewSelectAllState {
  const keys = selectableKeys(host);
  if (exclusives.has(host)) {
    const excluded = exclusives.get(host)!.excluded;
    return excluded.size ? 'mixed' : 'all';
  }
  const chosen = keys.filter((key) => host.selectedKeys.includes(key));
  return !chosen.length
    ? 'none'
    : chosen.length === keys.length
      ? 'all'
      : 'mixed';
}


/** Header checkbox: selects or clears only the current page. */
export function toggleSelectAll(host: SelectionHost): boolean {
  const keys = selectableKeys(host);
  const state = selectAllState(host);
  const clear =
    state === 'all' ||
    (state === 'mixed' &&
      host.selectionOptions?.indeterminateClickBehavior === 'clear');
  exclusives.delete(host);
  if (clear)
    return commitSelection(
      host,
      host.selectedKeys.filter((key) => !keys.includes(key)),
      'checkbox',
      'select-all-off',
    );
  return commitSelection(
    host,
    [...new Set([...host.selectedKeys, ...keys])],
    'checkbox',
    'select-all',
  );
}


export const selectAll = (host: SelectionHost): boolean =>
  commitSelection(
    host,
    [...new Set([...host.selectedKeys, ...selectableKeys(host)])],
    'api',
    'select-all',
  );


export function clearSelection(host: SelectionHost): boolean {
  exclusives.delete(host);
  return commitSelection(host, [], 'api', 'clear');
}


/** 'Select all N': switches to exclude mode so unloaded items count too. */
export function selectEntireDataset(host: SelectionHost): void {
  const total = host.selectionOptions?.totalCount ?? host.visibleKeys().length;
  exclusives.set(host, { total, excluded: new Set() });
  commitSelection(host, selectableKeys(host), 'api', 'select-dataset');
  exclusives.get(host)!.excluded.clear();
  host.emit('selection-scope-change', { mode: 'exclude', count: total });
  host.requestUpdate();
}


export interface WarDataViewSelectionModel {
  mode: 'include' | 'exclude';
  keys: Key[];
  excludedKeys: Key[];
  count: number;
}


export function getSelectionModel(
  host: SelectionHost,
): WarDataViewSelectionModel {
  const exclusive = exclusives.get(host);
  return exclusive
    ? {
        mode: 'exclude',
        keys: [],
        excludedKeys: [...exclusive.excluded],
        count: exclusive.total - exclusive.excluded.size,
      }
    : {
        mode: 'include',
        keys: [...host.selectedKeys],
        excludedKeys: [],
        count: host.selectedKeys.length,
      };
}


export const isSelected = (host: SelectionHost, key: Key): boolean => {
  const exclusive = exclusives.get(host);
  return exclusive
    ? !exclusive.excluded.has(key)
    : host.selectedKeys.includes(key);
};


/** Banner offering to extend a full-page selection to the whole dataset. */
export function renderSelectAllBanner(
  host: SelectionHost,
): TemplateResult | typeof nothing {
  const total = host.selectionOptions?.totalCount;
  if (!total || exclusives.has(host) || selectAllState(host) !== 'all')
    return nothing;
  const shown = host.visibleKeys().length;
  if (total <= shown) return nothing;
  return html`<div role="status" part="select-all-banner">
    All ${shown.toLocaleString('en-US')} items on this page are selected.
    <button type="button" @click=${() => selectEntireDataset(host)}>
      Select all ${total.toLocaleString('en-US')}
    </button>
  </div>`;
}


registerDataViewFeatures({
  isSelectable,
  selectAllState,
  toggleSelectAll,
  selectAll,
  clearSelection,
  selectEntireDataset,
  getSelectionModel,
  isSelected,
  renderSelectAllBanner,
  anchorKeyOf,
  setAnchorKey,
  renderSelectionCheckbox,
  syncSelection,
  applySelection,
  reconcileSelectionMode,
  commitSelection,
  batchSelection,
});
