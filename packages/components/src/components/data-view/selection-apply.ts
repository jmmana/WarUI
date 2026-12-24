import { dataViewFeatures } from './features.js';
import { getRangeOrder } from './get-range-order.js';

export type Key = string | number;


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
  /**
   * The application owns selectedKeys: gestures only request changes. Without
   * it, selectedKeys is written by the view too, as in 2.0.0.
   */
  controlled?: boolean;
  /** Order a Shift range follows: as drawn (default) or as in `data`. */
  rangeOrder?: 'visual' | 'data';
  /** What the header checkbox selects. 'prompt' (default) offers the rest in a banner. */
  selectAllScope?: 'page' | 'dataset' | 'prompt';
  /** Your own banner offering the whole dataset. */
  renderSelectAllBanner?: (context: { shown: number; total: number; selectAll(): void }) => unknown;
  /** Your own item checkbox. */
  renderCheckbox?: (context: WarDataViewCheckboxContext) => unknown;
  /** Whether arrow keys stop on disabled items (default) or pass over them. */
  disabledBehavior?: 'focusable' | 'skip-focus';
  /** false emits a change for every step of a lasso drag, not one on release. */
  batchSelectionEvents?: boolean;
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
  checkboxPosition?: 'start' | 'end' | 'overlay-on-hover';
  modifierKeyResolver?: (event: ModifierState) => {
    toggle: boolean;
    range: boolean;
  };
}

export interface WarDataViewCheckboxContext {
  key: Key;
  item: unknown;
  label: string;
  checked: boolean;
  disabled: boolean;
  /** Why the item cannot be selected, when `nonSelectableReason` says. */
  reason: string | undefined;
  toggle(event?: ModifierState): void;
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


export interface SelectionHost extends HTMLElement {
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

export const exclusives = new WeakMap<object, Exclusive>();

export const lastIndex = new WeakMap<object, number>();

export const initialised = new WeakSet<object>();

export const anchors = new WeakMap<object, Key>();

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


type SelectionOptions = NonNullable<SelectionHost['selectionOptions']>;

/** Single mode: select the key or (when allowed) deselect it. */
function applySingle(host: SelectionHost, key: Key, source: WarDataViewSelectionSource, options: SelectionOptions): boolean {
  if (host.selectedKeys.includes(key)) {
    const deselectAllowed =
      options.allowDeselect !== false && !options.selectionRequired;
    return deselectAllowed
      ? commitSelection(host, [], source, 'deselect')
      : false;
  }
  anchors.set(host, key);
  return commitSelection(host, [key], source, 'select');
}

/** Shift-range selection from the anchor to the key. */
function applyRange(host: SelectionHost, key: Key, source: WarDataViewSelectionSource, keepBase: boolean): boolean {
  const range = rangeKeys(getRangeOrder(host, anchors.get(host)!, key), anchors.get(host)!, key).filter(
    (entry) => isSelectable(host, entry),
  );
  const base = keepBase ? host.selectedKeys : [];
  return commitSelection(
    host,
    [...new Set([...base, ...range])],
    source,
    'range',
  );
}

/** Toggles one key in the current selection. */
function applyToggle(host: SelectionHost, key: Key, source: WarDataViewSelectionSource, options: SelectionOptions): boolean {
  const current = host.selectedKeys;
  if (current.includes(key)) {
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
  // On Apple systems Ctrl+click opens the context menu; only Cmd toggles.
  const apple = /Mac|iPhone|iPad/.test(navigator.platform);
  const ctrl = event.ctrlKey && !(apple && source === 'pointer');
  const resolved = options.modifierKeyResolver?.(event) ?? {
    toggle: Boolean(ctrl || event.metaKey),
    range: Boolean(event.shiftKey),
  };
  if (mode === 'single') return applySingle(host, key, source, options);
  if (mode === 'checkbox' && source === 'pointer') {
    if (options.clickSelectsInCheckboxMode !== true) return false;
  }
  const checkbox = mode === 'checkbox';
  if (resolved.range && anchors.has(host))
    return applyRange(host, key, source, checkbox || resolved.toggle);
  anchors.set(host, key);
  const toggle =
    checkbox || resolved.toggle || options.selectionBehavior === 'toggle';
  if (toggle) return applyToggle(host, key, source, options);
  return commitSelection(host, [key], source, 'replace');
}
