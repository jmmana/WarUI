/** Pure extension points: event bus, middleware chains, plugin registry, headless prop getters. */

export type AutoCompleteListener = (detail: unknown) => void;

/** `on` / `off` / `emit` with the same payloads as the DOM `war-*` events. */
export class AutoCompleteBus {
  private readonly map = new Map<string, Set<AutoCompleteListener>>();

  on(name: string, listener: AutoCompleteListener): () => void {
    let set = this.map.get(name);
    if (!set) this.map.set(name, (set = new Set()));
    set.add(listener);
    return () => this.off(name, listener);
  }

  off(name: string, listener: AutoCompleteListener): void {
    this.map.get(name)?.delete(listener);
  }

  emit(name: string, detail: unknown): void {
    for (const l of [...(this.map.get(name) ?? [])]) l(detail);
  }
}

export type AutoCompleteQueryMiddleware = (
  query: string,
  next: (query: string) => string | null,
) => string | null;

/** Runs the chain in registration order; `null` skips the search. */
export function autoCompleteRunQuery(
  chain: readonly AutoCompleteQueryMiddleware[],
  query: string,
): string | null {
  const run = (i: number, q: string): string | null =>
    i >= chain.length ? q : chain[i]!(q, (n) => run(i + 1, n));
  return run(0, query);
}

export type AutoCompleteResultsMiddleware<T> = (
  items: readonly T[],
  query: string,
) => readonly T[];

export function autoCompleteRunResults<T>(
  chain: readonly AutoCompleteResultsMiddleware<T>[],
  items: readonly T[],
  query: string,
): readonly T[] {
  return chain.reduce((acc, m) => m(acc, query), items);
}

export type AutoCompleteSelectionMiddleware<T> = (
  value: T,
) => T | { reject: string } | Promise<T | { reject: string }>;

/** Async selection chain; resolves with the mapped value or a rejection message. */
export async function autoCompleteRunSelection<T>(
  chain: readonly AutoCompleteSelectionMiddleware<T>[],
  value: T,
): Promise<{ value: T } | { reject: string }> {
  let current = value;
  for (const m of chain) {
    const out = await m(current);
    if (typeof out === 'object' && out !== null && 'reject' in out)
      return { reject: out.reject };
    current = out;
  }
  return { value: current };
}

export interface AutoCompletePlugin {
  name: string;
  priority?: number;
  before?: readonly string[];
  after?: readonly string[];
  requires?: readonly string[];
  conflicts?: readonly string[];
  install?: (host: unknown) => void;
  destroy?: () => void;
  onStateChange?: (state: unknown) => void;
  queryMiddleware?: AutoCompleteQueryMiddleware;
  resultsMiddleware?: AutoCompleteResultsMiddleware<unknown>;
  selectionMiddleware?: AutoCompleteSelectionMiddleware<unknown>;
}

/** Resolves plugin order (priority, before/after) and reports invalid combinations. */
export function autoCompleteResolvePlugins(
  plugins: readonly AutoCompletePlugin[],
): { order: AutoCompletePlugin[]; errors: string[] } {
  const errors: string[] = [];
  const names = new Set(plugins.map((p) => p.name));
  for (const p of plugins) {
    for (const r of p.requires ?? [])
      if (!names.has(r)) errors.push(`${p.name} requires ${r}`);
    for (const c of p.conflicts ?? [])
      if (names.has(c)) errors.push(`${p.name} conflicts with ${c}`);
  }
  const sorted = [...plugins].sort(
    (a, b) =>
      (a.priority ?? 0) - (b.priority ?? 0) || a.name.localeCompare(b.name),
  );
  const placed: AutoCompletePlugin[] = [];
  const pending = [...sorted];
  let guard = pending.length * pending.length + 1;
  while (pending.length > 0 && guard-- > 0) {
    const p = pending.shift()!;
    const waitsFor = [
      ...(p.after ?? []),
      ...sorted.filter((o) => o.before?.includes(p.name)).map((o) => o.name),
    ].filter((n) => names.has(n) && !placed.some((q) => q.name === n));
    if (waitsFor.length > 0) pending.push(p);
    else placed.push(p);
  }
  if (pending.length > 0) {
    errors.push(`ordering cycle: ${pending.map((p) => p.name).join(', ')}`);
    placed.push(...pending);
  }
  return { order: placed, errors };
}

/** Reference plugin: remembers recent selections in memory (never sends data anywhere). */
export function autoCompleteRecentPlugin(max = 5): AutoCompletePlugin & {
  recent: () => readonly unknown[];
} {
  let items: unknown[] = [];
  return {
    name: 'recent-selections',
    selectionMiddleware: (value) => {
      items = [value, ...items.filter((v) => v !== value)].slice(0, max);
      return value;
    },
    recent: () => items,
  };
}

export interface AutoCompleteHeadlessState {
  open: boolean;
  inputValue: string;
  highlightedIndex: number;
  selected: unknown;
}

export type AutoCompleteAction =
  | { type: 'open' }
  | { type: 'close' }
  | { type: 'input'; text: string }
  | { type: 'highlight'; index: number }
  | { type: 'select'; value: unknown; label: string };

/** Pure transition function; `stateReducer` may adjust the proposed state. */
export function autoCompleteReduce(
  state: AutoCompleteHeadlessState,
  action: AutoCompleteAction,
  stateReducer?: (
    proposed: AutoCompleteHeadlessState,
    action: AutoCompleteAction,
    previous: AutoCompleteHeadlessState,
  ) => AutoCompleteHeadlessState,
): AutoCompleteHeadlessState {
  let next: AutoCompleteHeadlessState;
  switch (action.type) {
    case 'open':
      next = { ...state, open: true };
      break;
    case 'close':
      next = { ...state, open: false, highlightedIndex: -1 };
      break;
    case 'input':
      next = {
        ...state,
        inputValue: action.text,
        open: true,
        highlightedIndex: -1,
      };
      break;
    case 'highlight':
      next = { ...state, highlightedIndex: action.index };
      break;
    case 'select':
      next = {
        ...state,
        selected: action.value,
        inputValue: action.label,
        open: false,
        highlightedIndex: -1,
      };
      break;
  }
  return stateReducer ? stateReducer(next, action, state) : next;
}

/** Builds the combobox input attributes for the headless state. */
function getHeadlessInputProps(id: string, state: AutoCompleteHeadlessState) {
  return {
    role: 'combobox',
    'aria-expanded': String(state.open),
    'aria-controls': `${id}-list`,
    'aria-autocomplete': 'list',
    ...(state.highlightedIndex >= 0
      ? { 'aria-activedescendant': `${id}-opt-${state.highlightedIndex}` }
      : {}),
    value: state.inputValue,
  };
}

/** Vanilla headless core: state plus prop getters for your own markup. */
export function createAutoCompleteHeadless(options: {
  items: readonly { value: unknown; label: string }[];
  id?: string;
  stateReducer?: Parameters<typeof autoCompleteReduce>[2];
  onChange?: (state: AutoCompleteHeadlessState) => void;
}) {
  const id = options.id ?? 'ac';
  let state: AutoCompleteHeadlessState = {
    open: false,
    inputValue: '',
    highlightedIndex: -1,
    selected: null,
  };
  const dispatch = (a: AutoCompleteAction): void => {
    state = autoCompleteReduce(state, a, options.stateReducer);
    options.onChange?.(state);
  };
  return {
    get state() {
      return state;
    },
    dispatch,
    getInputProps: () => getHeadlessInputProps(id, state),
    getListboxProps: () => ({
      role: 'listbox',
      id: `${id}-list`,
      hidden: !state.open,
    }),
    getOptionProps: (index: number) => ({
      role: 'option',
      id: `${id}-opt-${index}`,
      'aria-selected': String(options.items[index]?.value === state.selected),
    }),
    getToggleProps: () => ({
      type: 'button',
      'aria-expanded': String(state.open),
      tabIndex: -1,
    }),
    getClearProps: () => ({ type: 'button', 'aria-label': 'Clear' }),
    select: (index: number) => {
      const it = options.items[index];
      if (it) dispatch({ type: 'select', value: it.value, label: it.label });
    },
  };
}
