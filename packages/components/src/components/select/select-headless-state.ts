import type {
  SelectPlugin,
  SelectControllerOptions,
} from './select-headless-controller.js';
import {
  type SelectChangeType,
  type SelectHeadlessState,
  selectFilterStrategies,
} from './select-headless-filters.js';

/** Shared state of one headless controller. */
export interface SelectControllerCore<T> {
  options: SelectControllerOptions<T>;
  label: (item: T) => string;
  plugins: SelectPlugin<T>[];
  internal: SelectHeadlessState<T>;
  listeners: Set<() => void>;
  snapshot: SelectHeadlessState<T>;
}

/** Creates the shared state of a controller from its options. */
export function createControllerCore<T>(
  options: SelectControllerOptions<T>,
): SelectControllerCore<T> {
  const label = options.itemToString ?? ((item: T) => String(item));
  const plugins = [...(options.plugins ?? [])].sort(
    (a, b) => (a.order ?? 0) - (b.order ?? 0),
  );
  const internal: SelectHeadlessState<T> = {
    selectedItem: undefined,
    isOpen: false,
    inputValue: '',
    highlightedIndex: -1,
    ...options.defaults,
  };
  const core: SelectControllerCore<T> = {
    options,
    label,
    plugins,
    internal,
    listeners: new Set<() => void>(),
    snapshot: internal,
  };
  core.snapshot = getEffectiveState(core);
  return core;
}

/** Returns the internal state with the controlled slices on top. */
export function getEffectiveState<T>(
  core: SelectControllerCore<T>,
): SelectHeadlessState<T> {
  return {
    ...core.internal,
    ...core.options.controlled,
  };
}

/** Runs one lifecycle hook on every plugin. */
export function handlePluginHook<T>(
  core: SelectControllerCore<T>,
  hook: 'init' | 'open' | 'close' | 'destroy',
): void {
  core.plugins.forEach((p) => p[hook]?.());
}

/** Returns the items that match the input, with their match ranges. */
export function getVisibleRows<T>(core: SelectControllerCore<T>): {
  item: T;
  index: number;
  ranges: [number, number][];
}[] {
  const { options, label, plugins } = core;
  const state = getEffectiveState(core);
  const query =
    state.selectedItem !== undefined &&
    label(state.selectedItem) === state.inputValue
      ? ''
      : state.inputValue;
  const strategy =
    plugins.find((p) => p.filter)?.filter ??
    options.filter ??
    selectFilterStrategies.contains;
  const out: { item: T; index: number; ranges: [number, number][] }[] = [];
  options.items.forEach((item, index) => {
    const ranges = query ? strategy?.(label(item), query) : [];
    if (ranges) out.push({ item, index, ranges });
  });
  return out;
}

/** Reduces a proposed change, stores it and notifies the listeners. */
export function applyStateChange<T>(
  core: SelectControllerCore<T>,
  type: SelectChangeType,
  changes: Partial<SelectHeadlessState<T>>,
): void {
  const { options, internal, listeners } = core;
  const current = getEffectiveState(core);
  const proposed = { ...current, ...changes };
  const next = options.stateReducer
    ? options.stateReducer(current, { type, changes })
    : proposed;
  const changed = Object.fromEntries(
    Object.entries(next).filter(
      ([k, v]) => !Object.is(v, current[k as keyof SelectHeadlessState<T>]),
    ),
  ) as Partial<SelectHeadlessState<T>>;
  if (Object.keys(changed).length === 0) return;
  for (const key of Object.keys(changed) as (keyof SelectHeadlessState<T>)[]) {
    if (!(options.controlled && key in options.controlled))
      (internal as unknown as Record<string, unknown>)[key] = changed[key];
  }
  options.onStateChange?.({ type, changes: changed });
  core.snapshot = getEffectiveState(core);
  listeners.forEach((l) => l());
}

/** Selects the item at an index and closes the list. */
export function applyItemSelection<T>(
  core: SelectControllerCore<T>,
  index: number,
): void {
  const item = core.options.items[index];
  if (item === undefined) return;
  applyStateChange(core, 'select', {
    selectedItem: item,
    isOpen: false,
    inputValue: core.label(item),
  });
  core.plugins.forEach((p) => p.select?.(item));
}

/** Moves the highlight over the visible rows. */
export function applyHighlightMove<T>(
  core: SelectControllerCore<T>,
  by: number,
): void {
  const rows = getVisibleRows(core);
  const at = rows.findIndex(
    (r) => r.index === getEffectiveState(core).highlightedIndex,
  );
  const next = rows[Math.max(0, Math.min(rows.length - 1, at + by))];
  if (next) applyStateChange(core, 'highlight', { highlightedIndex: next.index });
}

/** Returns the ARIA prop getters of the trigger, listbox, options and label. */
export function getControllerProps<T>(
  core: SelectControllerCore<T>,
  id: string,
) {
  const { options } = core;
  return {
    getTriggerProps: () => ({
      role: 'combobox',
      id: `${id}-trigger`,
      'aria-expanded': core.snapshot.isOpen,
      'aria-controls': `${id}-listbox`,
      'aria-haspopup': 'listbox',
    }),
    getListboxProps: () => ({
      role: 'listbox',
      id: `${id}-listbox`,
      'aria-labelledby': `${id}-label`,
    }),
    getOptionProps: (index: number) => ({
      role: 'option',
      id: `${id}-option-${index}`,
      'aria-setsize': options.items.length,
      'aria-posinset': index + 1,
      'aria-selected': core.snapshot.selectedItem === options.items[index],
      'data-highlighted': core.snapshot.highlightedIndex === index,
    }),
    getLabelProps: () => ({ id: `${id}-label` }),
  };
}
