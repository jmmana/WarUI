import { html, nothing, type TemplateResult } from 'lit';
import { dataViewFeatures, registerDataViewFeatures } from './features.js';

type Key = string | number;

export type WarDataViewSelectionSource =
  'pointer' | 'keyboard' | 'checkbox' | 'api' | 'mode-change';

export interface WarDataViewSelectionOptions {
  allowDeselect?: boolean;
  selectionRequired?: boolean;
  /** 'replace': a plain click replaces; 'toggle': a plain click toggles. */
  selectionBehavior?: 'replace' | 'toggle';
  clickSelectsInCheckboxMode?: boolean;
  /** Keys selected on first render of an uncontrolled view. */
  defaultSelectedKeys?: Key[];
  /** The application owns selectedKeys: gestures only request changes. */
  controlled?: boolean;
  isItemDisabled?: (item: unknown, key: Key) => boolean;
  nonSelectableReason?: (item: unknown, key: Key) => string | undefined;
  isItemSelectable?: (item: unknown, key: Key) => boolean;
  showSelectAll?: boolean;
  indeterminateClickBehavior?: 'select' | 'clear';
  totalCount?: number;
  /** Keep selected keys that a filter hides (default true). */
  preserveSelectionOnFilter?: boolean;
  /** Show the 'N selected (M hidden by filter)' summary (default true). */
  showHiddenSelectionNotice?: boolean;
  checkboxPosition?: 'start' | 'end';
  modifierKeyResolver?: (event: ModifierState) => {
    toggle: boolean;
    range: boolean;
  };
}

export interface ModifierState {
  ctrlKey?: boolean;
  metaKey?: boolean;
  shiftKey?: boolean;
}

export interface WarDataViewSelectionChange {
  keys: Key[];
  added: Key[];
  removed: Key[];
  source: WarDataViewSelectionSource;
  reason: string;
  /** 'dataset' when an exclude-mode select-all stands for unloaded items. */
  scope: 'items' | 'dataset';
}

interface SelectionHost extends HTMLElement {
  getItemByKey?(key: Key): unknown;
  selectionMode: string;
  selectedKeys: Key[];
  selectionOptions?: WarDataViewSelectionOptions;
  onSelectionChange?: (change: WarDataViewSelectionChange) => void;
  visibleKeys(): Key[];
  emit(name: string, detail: unknown): void;
  requestUpdate(): void;
}

export type NormalizedSelectionMode =
  'none' | 'single' | 'multiple' | 'checkbox';

export const normalizeMode = (mode: string): NormalizedSelectionMode =>
  mode === 'multi' || mode === 'multiple'
    ? 'multiple'
    : mode === 'single' || mode === 'checkbox'
      ? mode
      : 'none';

interface Exclusive {
  total: number;
  excluded: Set<Key>;
}
const exclusives = new WeakMap<object, Exclusive>();
const lastIndex = new WeakMap<object, number>();
const initialised = new WeakSet<object>();
const anchors = new WeakMap<object, Key>();
export const anchorKeyOf = (host: object): Key | undefined => anchors.get(host);

interface Batch {
  base: Key[];
  latest: Key[];
  source: WarDataViewSelectionSource;
  reason: string;
}
const batches = new WeakMap<object, Batch>();

/** Runs fn and emits one combined change instead of one per step. */
export function batchSelection(host: SelectionHost, fn: () => void): boolean {
  if (batches.has(host)) {
    fn();
    return false;
  }
  const base = host.selectedKeys;
  const state: Batch = { base, latest: base, source: 'api', reason: 'batch' };
  batches.set(host, state);
  try {
    fn();
  } finally {
    batches.delete(host);
  }
  if (!host.selectionOptions?.controlled) host.selectedKeys = base;
  return commitSelection(host, state.latest, state.source, state.reason);
}

/** The single place where selection changes: computes the diff and emits. */
export function commitSelection(
  host: SelectionHost,
  keys: Key[],
  source: WarDataViewSelectionSource,
  reason: string,
): boolean {
  const batch = batches.get(host);
  if (batch) {
    batch.latest = keys;
    batch.source = source;
    batch.reason = reason;
    if (!host.selectionOptions?.controlled) host.selectedKeys = keys;
    return true;
  }
  const before = host.selectedKeys;
  keys = dataViewFeatures.limitSelection?.(host, keys, before) ?? keys;
  const added = keys.filter((key) => !before.includes(key));
  const removed = before.filter((key) => !keys.includes(key));
  if (!added.length && !removed.length) return false;
  if (!host.selectionOptions?.controlled) host.selectedKeys = keys;
  const lastKey = keys[keys.length - 1];
  if (lastKey !== undefined)
    lastIndex.set(host, Math.max(0, host.visibleKeys().indexOf(lastKey)));
  const exclusive = exclusives.get(host);
  if (exclusive) {
    for (const key of removed) exclusive.excluded.add(key);
    for (const key of added) exclusive.excluded.delete(key);
  }
  const dataset = reason === 'select-dataset';
  const change: WarDataViewSelectionChange = {
    keys: dataset ? [] : keys,
    added: dataset ? [] : added,
    removed,
    source,
    reason,
    scope: dataset ? 'dataset' : 'items',
  };
  host.onSelectionChange?.(change);
  host.emit('selection-change', change);
  host.requestUpdate();
  return true;
}

/** Keys between two items in visible order, inclusive. */
export function rangeKeys(order: Key[], from: Key, to: Key): Key[] {
  const a = order.indexOf(from);
  const b = order.indexOf(to);
  if (a < 0 || b < 0) return [to];
  return order.slice(Math.min(a, b), Math.max(a, b) + 1);
}

/** False for items that are disabled or not selectable. */
export function isSelectable(host: SelectionHost, key: Key): boolean {
  const options = host.selectionOptions;
  const item = host.getItemByKey?.(key);
  if (options?.isItemDisabled?.(item, key)) return false;
  return options?.isItemSelectable ? options.isItemSelectable(item, key) : true;
}

/** Applies one user gesture on an item according to the selection mode. */
export function applySelection(
  host: SelectionHost,
  key: Key,
  event: ModifierState = {},
  source: WarDataViewSelectionSource = 'pointer',
): boolean {
  const mode = normalizeMode(host.selectionMode);
  const options = host.selectionOptions ?? {};
  if (mode === 'none') return false;
  if (!isSelectable(host, key)) {
    host.emit('selection-rejected', {
      key,
      reason: options.nonSelectableReason?.(host.getItemByKey?.(key), key),
    });
    return false;
  }
  const current = host.selectedKeys;
  const selected = current.includes(key);
  const resolved = options.modifierKeyResolver?.(event) ?? {
    toggle: Boolean(event.ctrlKey || event.metaKey),
    range: Boolean(event.shiftKey),
  };
  const deselectAllowed =
    options.allowDeselect !== false && !options.selectionRequired;
  if (mode === 'single') {
    if (selected)
      return deselectAllowed
        ? commitSelection(host, [], source, 'deselect')
        : false;
    anchors.set(host, key);
    return commitSelection(host, [key], source, 'select');
  }
  if (mode === 'checkbox' && source === 'pointer') {
    if (options.clickSelectsInCheckboxMode !== true) return false;
  }
  const checkbox = mode === 'checkbox';
  if (resolved.range && anchors.has(host)) {
    const range = rangeKeys(host.visibleKeys(), anchors.get(host)!, key).filter(
      (entry) => isSelectable(host, entry),
    );
    const base = checkbox || resolved.toggle ? current : [];
    return commitSelection(
      host,
      [...new Set([...base, ...range])],
      source,
      'range',
    );
  }
  anchors.set(host, key);
  const toggle =
    checkbox || resolved.toggle || options.selectionBehavior === 'toggle';
  if (toggle) {
    if (selected) {
      if (options.selectionRequired && current.length === 1) return false;
      return commitSelection(
        host,
        current.filter((entry) => entry !== key),
        source,
        'toggle-off',
      );
    }
    return commitSelection(host, [...current, key], source, 'toggle-on');
  }
  return commitSelection(host, [key], source, 'replace');
}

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

/** Checkbox control of an item; clicking it toggles, shift extends a range. */
export function renderSelectionCheckbox(
  host: SelectionHost,
  key: Key,
  label = 'Select item',
): TemplateResult | typeof nothing {
  if (normalizeMode(host.selectionMode) !== 'checkbox') return nothing;
  const blocked =
    !host.selectedKeys.includes(key) && dataViewFeatures.atLimit?.(host);
  return html`<span role="gridcell"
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
