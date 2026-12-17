import { type SelectMiddleware, type SelectFilterStrategy, type SelectHeadlessState, type SelectProposedChange, type SelectChangeType, selectFilterStrategies } from './select-headless-filters.js';

export interface SelectPlugin<T> {
  name: string;
  order?: number;
  init?: () => void;
  open?: () => void;
  close?: () => void;
  select?: (item: T) => void;
  destroy?: () => void;
  data?: SelectMiddleware<T>;
  filter?: SelectFilterStrategy;
  keys?: Record<string, string>;
  decorate?: (label: string) => string;
}


export const selectDefinePlugin = <T>(
  plugin: SelectPlugin<T>,
): SelectPlugin<T> => plugin;


export interface SelectControllerOptions<T> {
  items: readonly T[];
  itemToString?: (item: T) => string;
  itemToKey?: (item: T) => string;
  defaults?: Partial<SelectHeadlessState<T>>;
  /** Controlled slices; the controller never changes these itself. */
  controlled?: Partial<SelectHeadlessState<T>>;
  filter?: SelectFilterStrategy;
  stateReducer?: (
    state: SelectHeadlessState<T>,
    proposed: SelectProposedChange<T>,
  ) => SelectHeadlessState<T>;
  onStateChange?: (change: {
    type: SelectChangeType;
    changes: Partial<SelectHeadlessState<T>>;
  }) => void;
  plugins?: readonly SelectPlugin<T>[];
  columns?: number;
  id?: string;
}


/** Framework-free state machine with subscribe and getSnapshot. */
export function selectCreateController<T>(options: SelectControllerOptions<T>) {
  const label = options.itemToString ?? ((item: T) => String(item));
  const plugins = [...(options.plugins ?? [])].sort(
    (a, b) => (a.order ?? 0) - (b.order ?? 0),
  );
  const id = options.id ?? 'war-select';
  const internal: SelectHeadlessState<T> = {
    selectedItem: undefined,
    isOpen: false,
    inputValue: '',
    highlightedIndex: -1,
    ...options.defaults,
  };
  const listeners = new Set<() => void>();
  const effective = (): SelectHeadlessState<T> => ({
    ...internal,
    ...options.controlled,
  });
  let snapshot = effective();
  const run = (hook: 'init' | 'open' | 'close' | 'destroy') =>
    plugins.forEach((p) => p[hook]?.());
  const visible = (): {
    item: T;
    index: number;
    ranges: [number, number][];
  }[] => {
    const state = effective();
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
  };
  const apply = (
    type: SelectChangeType,
    changes: Partial<SelectHeadlessState<T>>,
  ) => {
    const current = effective();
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
    for (const key of Object.keys(
      changed,
    ) as (keyof SelectHeadlessState<T>)[]) {
      if (!(options.controlled && key in options.controlled))
        (internal as unknown as Record<string, unknown>)[key] = changed[key];
    }
    options.onStateChange?.({ type, changes: changed });
    snapshot = effective();
    listeners.forEach((l) => l());
  };
  run('init');
  const controller = {
    getSnapshot: () => snapshot,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    open() {
      apply('open', {
        isOpen: true,
        highlightedIndex: Math.max(0, effective().highlightedIndex),
      });
      run('open');
    },
    close() {
      apply('close', { isOpen: false, highlightedIndex: -1 });
      run('close');
    },
    toggle() {
      if (effective().isOpen) controller.close();
      else controller.open();
    },
    selectItem(index: number) {
      const item = options.items[index];
      if (item === undefined) return;
      apply('select', {
        selectedItem: item,
        isOpen: false,
        inputValue: label(item),
      });
      plugins.forEach((p) => p.select?.(item));
    },
    clear: () => apply('clear', { selectedItem: undefined, inputValue: '' }),
    highlightIndex: (index: number) =>
      apply('highlight', { highlightedIndex: index }),
    setInputValue: (inputValue: string) =>
      apply('input', { inputValue, isOpen: true }),
    move(by: number) {
      const rows = visible();
      const at = rows.findIndex(
        (r) => r.index === effective().highlightedIndex,
      );
      const next = rows[Math.max(0, Math.min(rows.length - 1, at + by))];
      if (next) apply('highlight', { highlightedIndex: next.index });
    },
    visible,
    destroy: () => run('destroy'),
    getTriggerProps: () => ({
      role: 'combobox',
      id: `${id}-trigger`,
      'aria-expanded': snapshot.isOpen,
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
      'aria-selected': snapshot.selectedItem === options.items[index],
      'data-highlighted': snapshot.highlightedIndex === index,
    }),
    getLabelProps: () => ({ id: `${id}-label` }),
    total: () => options.items.length,
  };
  return controller;
}


/** Keeps a read-only slice subscription: notifies only when the slice changes. */
export function selectUseSelector<T, S>(
  controller: Pick<
    ReturnType<typeof selectCreateController<T>>,
    'getSnapshot' | 'subscribe'
  >,
  selector: (s: SelectHeadlessState<T>) => S,
  onChange: (value: S) => void,
) {
  let last = selector(controller.getSnapshot());
  return controller.subscribe(() => {
    const next = selector(controller.getSnapshot());
    if (!Object.is(next, last)) {
      last = next;
      onChange(next);
    }
  });
}
