import { str } from './framework-instance.js';

export interface WarDataListControllable<T> {
  get(): T;
  set(next: T): void;
  readonly controlled: boolean;
  /** Called by the parent when a controlled value prop changes. */
  sync(value: T): void;
}


/** Controlled and uncontrolled state in one helper (F03, F05, F08). */
export function createControllable<T>(options: {
  value?: T;
  defaultValue: T;
  onChange?: (next: T, previous: T) => void;
}): WarDataListControllable<T> {
  const controlled = options.value !== undefined;
  let current = controlled ? (options.value as T) : options.defaultValue;
  return {
    controlled,
    get: () => current,
    set(next) {
      if (Object.is(next, current)) return;
      const previous = current;
      options.onChange?.(next, previous);
      if (!controlled) current = next;
    },
    sync(value) {
      current = value;
    },
  };
}


/** Two-way binding that never loops: writes equal to the current value are dropped (F05). */
export function createTwoWayBinding<T>(
  initial: T,
  equals: (a: T, b: T) => boolean = Object.is,
) {
  let value = initial;
  const listeners = new Set<(value: T) => void>();
  return {
    get: () => value,
    /** Write from outside (a ref). Returns whether the list needs updating. */
    setExternal(next: T): boolean {
      if (equals(next, value)) return false;
      value = next;
      return true;
    },
    /** Write from the list. Emits update events only for real changes. */
    setFromList(next: T): boolean {
      if (equals(next, value)) return false;
      value = next;
      for (const listener of [...listeners]) listener(next);
      return true;
    },
    onUpdate(listener: (value: T) => void) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}


export function mergeListHandlers<E>(
  ...handlers: (((event: E) => void) | undefined)[]
): (event: E) => void {
  return (event) => {
    for (const handler of handlers) handler?.(event);
  };
}


export interface WarDataListHeadlessState {
  items: readonly Record<string, unknown>[];
  selection: readonly unknown[];
  filter: string;
  sort?: { field: string; direction: 'asc' | 'desc' };
  active: number;
}


type HeadlessMode = 'none' | 'single' | 'multiple';
type HeadlessItem = Record<string, unknown>;

/** Filters the items by text and sorts them by the active sort. */
function visibleRows(state: WarDataListHeadlessState, text: string): HeadlessItem[] {
  const needle = state.filter.toLowerCase();
  let rows = state.items.filter((item) =>
    str(item[text]).toLowerCase().includes(needle),
  );
  const sort = state.sort;
  if (sort) {
    const sign = sort.direction === 'asc' ? 1 : -1;
    rows = [...rows].sort(
      (a, b) => sign * str(a[sort.field]).localeCompare(str(b[sort.field])),
    );
  }
  return rows;
}

/** Returns the state with the selection toggled for the id. */
function toggleSelection(state: WarDataListHeadlessState, mode: HeadlessMode, id: unknown): WarDataListHeadlessState {
  if (mode === 'none') return state;
  const has = state.selection.includes(id);
  return {
    ...state,
    selection:
      mode === 'single'
        ? has
          ? []
          : [id]
        : has
          ? state.selection.filter((value) => value !== id)
          : [...state.selection, id],
  };
}

/** Builds the keyboard and aria props of the list container. */
function buildListProps(
  mode: HeadlessMode,
  move: (delta: number) => void,
  user: { onKeyDown?: (event: { key: string }) => void },
) {
  return {
    role: mode === 'none' ? 'list' : 'listbox',
    'aria-multiselectable': mode === 'multiple' ? 'true' : undefined,
    onKeyDown: mergeListHandlers(user.onKeyDown, (event: { key: string }) => {
      if (event.key === 'ArrowDown') move(1);
      else if (event.key === 'ArrowUp') move(-1);
    }),
  };
}

/** Builds the state-changing actions of the headless list. */
function buildHeadlessActions(
  read: () => WarDataListHeadlessState,
  write: (state: WarDataListHeadlessState) => void,
  mode: HeadlessMode,
  visibleCount: () => number,
) {
  return {
    select(id: unknown) {
      write(toggleSelection(read(), mode, id));
    },
    sortBy(field: string) {
      const state = read();
      const same = state.sort?.field === field;
      write({
        ...state,
        sort: {
          field,
          direction: same && state.sort?.direction === 'asc' ? 'desc' : 'asc',
        },
      });
    },
    setFilter(filter: string) {
      write({ ...read(), filter, active: 0 });
    },
    move(delta: number) {
      const state = read();
      const max = visibleCount() - 1;
      write({
        ...state,
        active: Math.max(0, Math.min(max, state.active + delta)),
      });
    },
  };
}

/** Builds the role, selection and click props of one item. */
function buildItemProps(
  state: WarDataListHeadlessState,
  mode: HeadlessMode,
  actions: { select(id: unknown): void },
  id: unknown,
  index: number,
  user: { onClick?: (event: unknown) => void },
) {
  return {
    role: mode === 'none' ? 'listitem' : 'option',
    'aria-selected': state.selection.includes(id),
    tabIndex: state.active === index ? 0 : -1,
    onClick: mergeListHandlers(user.onClick, () => actions.select(id)),
  };
}

/** Headless model behind useWarDataList and equivalents (F04). */
export function createHeadlessList(options: {
  items: readonly Record<string, unknown>[];
  itemKey?: string;
  selectionMode?: 'none' | 'single' | 'multiple';
  textField?: string;
}) {
  const key = options.itemKey ?? 'id';
  const text = options.textField ?? 'name';
  const mode = options.selectionMode ?? 'single';
  let state: WarDataListHeadlessState = {
    items: options.items,
    selection: [],
    filter: '',
    active: 0,
  };
  const visible = () => visibleRows(state, text);
  const actions = buildHeadlessActions(
    () => state,
    (next) => {
      state = next;
    },
    mode,
    () => visible().length,
  );
  return {
    get state() {
      return state;
    },
    visible,
    actions,
    getListProps(user: { onKeyDown?: (event: { key: string }) => void } = {}) {
      return buildListProps(mode, (delta) => actions.move(delta), user);
    },
    getItemProps(
      index: number,
      user: { onClick?: (event: unknown) => void } = {},
    ) {
      return buildItemProps(state, mode, actions, visible()[index]?.[key], index, user);
    },
  };
}


/** Banana-box helper: `[(selection)]` is `[selection]` plus `(selectionChange)` (F06). */
export function bananaBinding(name: string) {
  return { input: name, output: `${name}Change` };
}
