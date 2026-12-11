/** Headless controller, plugins, render props and composition helpers. */

export interface SelectHeadlessState<T> {
  selectedItem: T | undefined;
  isOpen: boolean;
  inputValue: string;
  highlightedIndex: number;
}

export type SelectChangeType =
  'select' | 'open' | 'close' | 'toggle' | 'input' | 'highlight' | 'clear';

export interface SelectProposedChange<T> {
  type: SelectChangeType;
  changes: Partial<SelectHeadlessState<T>>;
}

export interface SelectFilterResult {
  index: number;
  ranges: [number, number][];
}

export type SelectFilterStrategy = (
  label: string,
  query: string,
) => [number, number][] | null;

const fold = (s: string) =>
  s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export const selectFilterStrategies: Record<string, SelectFilterStrategy> = {
  contains(label, query) {
    const at = label.toLowerCase().indexOf(query.toLowerCase());
    return at < 0 ? null : [[at, at + query.length]];
  },
  startsWith: (label, query) =>
    label.toLowerCase().startsWith(query.toLowerCase())
      ? [[0, query.length]]
      : null,
  wordPrefix(label, query) {
    const re = new RegExp(
      `(^|\\s)(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`,
      'i',
    );
    const m = re.exec(label);
    return m
      ? [
          [
            m.index + (m[1]?.length ?? 0),
            m.index + (m[1]?.length ?? 0) + query.length,
          ],
        ]
      : null;
  },
  diacritic(label, query) {
    const at = fold(label).indexOf(fold(query));
    return at < 0 ? null : [[at, at + query.length]];
  },
};

export type SelectMiddleware<T> = (items: readonly T[]) => readonly T[];

export const selectPipeline =
  <T>(...middlewares: SelectMiddleware<T>[]): SelectMiddleware<T> =>
  (items) =>
    middlewares.reduce<readonly T[]>((acc, mw) => mw(acc), items);

export const selectDedupe =
  <T>(key: (item: T) => string): SelectMiddleware<T> =>
  (items) => {
    const seen = new Set<string>();
    return items.filter((item) => !seen.has(key(item)) && seen.add(key(item)));
  };
export const selectSortBy =
  <T>(key: (item: T) => string): SelectMiddleware<T> =>
  (items) =>
    [...items].sort((a, b) => key(a).localeCompare(key(b)));
export const selectLimit =
  <T>(n: number): SelectMiddleware<T> =>
  (items) =>
    items.slice(0, n);
export const selectPinFirst =
  <T>(isPinned: (item: T) => boolean): SelectMiddleware<T> =>
  (items) => [...items.filter(isPinned), ...items.filter((i) => !isPinned(i))];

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

type Handler = (event: {
  defaultPrevented?: boolean;
  preventInternal?: boolean;
}) => void;

/** Chains handlers; a user handler may set `preventInternal` to skip the internal one. */
export function selectMergeProps(
  internal: Record<string, unknown>,
  user: Record<string, unknown>,
): Record<string, unknown> {
  const merged: Record<string, unknown> = { ...internal, ...user };
  for (const key of Object.keys(user)) {
    const a = internal[key];
    const b = user[key];
    if (
      /^on[A-Z]/.test(key) &&
      typeof a === 'function' &&
      typeof b === 'function'
    ) {
      merged[key] = (event: Parameters<Handler>[0]) => {
        (b as Handler)(event);
        if (!event.preventInternal) (a as Handler)(event);
      };
    }
  }
  if (internal.id && user.id) merged.id = user.id;
  return merged;
}

export type SelectPartName =
  | 'Root'
  | 'Trigger'
  | 'Value'
  | 'Listbox'
  | 'Option'
  | 'Label'
  | 'Group'
  | 'GroupLabel'
  | 'Input'
  | 'TagList'
  | 'Tag'
  | 'TagRemove';

/** Props every compound part receives from the shared controller. */
export function selectPartProps<T>(
  part: SelectPartName,
  controller: ReturnType<typeof selectCreateController<T>>,
  index = 0,
): Record<string, unknown> {
  const s = controller.getSnapshot();
  switch (part) {
    case 'Trigger':
      return controller.getTriggerProps();
    case 'Listbox':
      return controller.getListboxProps();
    case 'Option':
      return controller.getOptionProps(index);
    case 'Label':
      return controller.getLabelProps();
    case 'Group':
      return { role: 'group', 'aria-labelledby': `group-${index}-label` };
    case 'GroupLabel':
      return { id: `group-${index}-label`, role: 'presentation' };
    case 'Input':
      return {
        role: 'combobox',
        value: s.inputValue,
        'aria-autocomplete': 'list',
      };
    case 'TagList':
      return { role: 'list' };
    case 'Tag':
      return { role: 'listitem', tabIndex: 0 };
    case 'TagRemove':
      return { type: 'button', 'aria-label': 'Remove', tabIndex: 0 };
    case 'Value':
      return { 'data-placeholder': s.selectedItem === undefined };
    default:
      return { 'data-open': s.isOpen };
  }
}

/** Replaces a part by slot and adds slotProps. */
export function selectResolveSlots<T extends string>(
  defaults: Record<T, string>,
  slots: Partial<Record<T, string>> = {},
  slotProps: Partial<Record<T, Record<string, string>>> = {},
) {
  return Object.fromEntries(
    (Object.keys(defaults) as T[]).map((k) => [
      k,
      { component: slots[k] ?? defaults[k], props: slotProps[k] ?? {} },
    ]),
  ) as Record<T, { component: string; props: Record<string, string> }>;
}

export interface SelectOptionState {
  selected: boolean;
  highlighted: boolean;
  disabled: boolean;
  ranges: [number, number][];
}

export const selectRenderOptions = <T>(
  controller: ReturnType<typeof selectCreateController<T>>,
  render: (item: T, state: SelectOptionState) => string,
  disabled: (item: T) => boolean = () => false,
) => {
  const s = controller.getSnapshot();
  return controller.visible().map(({ item, index, ranges }) =>
    render(item, {
      selected: s.selectedItem === item,
      highlighted: s.highlightedIndex === index,
      disabled: disabled(item),
      ranges,
    }),
  );
};

export const selectRenderValue = <T>(
  selected: readonly T[],
  label: (item: T) => string,
  placeholder = 'Select',
  summaryAfter = 2,
) =>
  selected.length === 0
    ? placeholder
    : selected.length <= summaryAfter
      ? selected.map(label).join(', ')
      : `${selected.length} selected`;

/** Items from data or from declarative children, in one collection. */
export function selectCollection<T>(
  source:
    | { items: readonly T[] }
    | { children: readonly { value: string; label: string }[] },
  itemToKey: (item: T) => string = String,
  itemToString: (item: T) => string = String,
) {
  const entries =
    'items' in source
      ? source.items.map((item) => ({
          key: itemToKey(item),
          label: itemToString(item),
        }))
      : source.children.map((c) => ({ key: c.value, label: c.label }));
  return { entries, size: entries.length, at: (i: number) => entries[i] };
}

/** Async source: debounce is the caller's timer; stale responses never win; results are cached. */
export function selectAsyncSource<T>(
  load: (query: string, signal: AbortSignal) => Promise<T[]>,
) {
  let seq = 0;
  let controller: AbortController | undefined;
  const cache = new Map<string, T[]>();
  return {
    cache,
    async search(query: string): Promise<{ items: T[]; stale: boolean }> {
      const cached = cache.get(query);
      if (cached) return { items: cached, stale: false };
      controller?.abort();
      controller = new AbortController();
      const mine = (seq += 1);
      const signal = controller.signal;
      try {
        const items = await load(query, signal);
        if (mine !== seq) return { items: [], stale: true };
        cache.set(query, items);
        return { items, stale: false };
      } catch {
        return { items: [], stale: true };
      }
    },
  };
}

export const selectDecorate = (
  label: string,
  decorators: readonly ((label: string) => string)[],
) => decorators.reduce((acc, d) => d(acc), label);

export interface SelectKeymap {
  [chord: string]: string;
}
export const selectDefaultKeymap: SelectKeymap = {
  ArrowDown: 'next',
  ArrowUp: 'previous',
  Enter: 'select',
  Escape: 'close',
};

export function selectResolveKey(
  keymap: SelectKeymap,
  overrides: SelectKeymap,
  event: { key: string; ctrlKey?: boolean },
) {
  const chord = event.ctrlKey ? `Ctrl+${event.key}` : event.key;
  return { ...keymap, ...overrides }[chord];
}

/** Next index in a grid layout, row-major. */
export function selectGridMove(
  index: number,
  key: string,
  columns: number,
  count: number,
): number {
  const delta =
    (
      {
        ArrowRight: 1,
        ArrowLeft: -1,
        ArrowDown: columns,
        ArrowUp: -columns,
      } as Record<string, number>
    )[key] ?? 0;
  const next = index + delta;
  return next < 0 || next >= count ? index : next;
}

/** Positioning escape hatch: the consumer supplies the layer; the select keeps outside-click and focus return. */
export function selectOwnPositioning(
  layer: { show: (anchor: string) => void; hide: () => void },
  anchor = 'trigger',
) {
  let focus = '';
  return {
    open(from: string) {
      focus = from;
      layer.show(anchor);
    },
    outsideClick() {
      layer.hide();
      return focus;
    },
  };
}

/** Reports composition mistakes found in a rendered prop list. */
export function selectValidateComposition(
  parts: readonly { part: SelectPartName; props: Record<string, unknown> }[],
): string[] {
  const issues: string[] = [];
  const ids = new Set<string>();
  const has = (p: SelectPartName) => parts.some((x) => x.part === p);
  if (
    has('Listbox') &&
    !has('Label') &&
    !parts.some((x) => x.props['aria-label'])
  )
    issues.push('Missing label');
  for (const { part, props } of parts) {
    const id = props.id;
    if (typeof id === 'string') {
      if (ids.has(id)) issues.push(`Duplicate id ${id}`);
      ids.add(id);
    }
    if (part === 'Option' && props.role !== 'option')
      issues.push('Option role overridden');
    if (part === 'Trigger' && props['aria-expanded'] === undefined)
      issues.push('Trigger props not spread');
  }
  return issues;
}
