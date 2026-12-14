/** Opt-in framework-integration helpers for WarDataList (area A13). Pure, no DOM or framework imports. */

function str(value: unknown): string {
  return typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean'
    ? String(value)
    : '';
}

export interface WarDataListCoreState {
  items: readonly Record<string, unknown>[];
  selection: readonly unknown[];
  sort?: { field: string; direction: 'asc' | 'desc' };
  filter: string;
  page: number;
}

export interface WarDataListCoreOptions {
  items?: readonly Record<string, unknown>[];
  itemKey?: string;
  onStateChange?: (state: WarDataListCoreState) => void;
  warn?: (message: string) => void;
}

export interface WarDataListCore {
  mount(host: Element): void;
  destroy(): void;
  getState(): WarDataListCoreState;
  setState(patch: Partial<WarDataListCoreState>): void;
  subscribe(listener: (state: WarDataListCoreState) => void): () => void;
  readonly mounted: boolean;
}

/** Framework-agnostic core: owns state; adapters only wrap this object. */
export function createDataList(
  options: WarDataListCoreOptions = {},
): WarDataListCore {
  let state: WarDataListCoreState = {
    items: options.items ?? [],
    selection: [],
    filter: '',
    page: 1,
  };
  const listeners = new Set<(state: WarDataListCoreState) => void>();
  let host: Element | undefined;
  let element: Element | undefined;
  let destroyed = false;
  const key = options.itemKey ?? 'id';
  const checkKeys = () => {
    const seen = new Set<unknown>();
    for (const item of state.items) {
      if (seen.has(item[key]))
        options.warn?.(`Duplicate itemKey "${String(item[key])}"`);
      seen.add(item[key]);
    }
  };
  checkKeys();
  return {
    get mounted() {
      return element !== undefined;
    },
    mount(target) {
      if (destroyed || host === target) return;
      if (host) this.destroy();
      destroyed = false;
      host = target;
      element = target.ownerDocument.createElement('war-data-list');
      element.setAttribute('item-key', key);
      target.append(element);
    },
    destroy() {
      element?.remove();
      element = undefined;
      host = undefined;
      listeners.clear();
      destroyed = true;
    },
    getState: () => state,
    setState(patch) {
      if (destroyed) return;
      const next = { ...state, ...patch };
      const changed = (
        Object.keys(patch) as (keyof WarDataListCoreState)[]
      ).some((name) => patch[name] !== state[name]);
      if (!changed) return;
      state = next;
      if (patch.items) checkKeys();
      options.onStateChange?.(state);
      for (const listener of [...listeners]) listener(state);
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

/** Attribute and event contract of the custom element (F02, F12). */
export const WAR_DATA_LIST_ATTRIBUTE_MAP = {
  'selection-mode': 'selectionMode',
  'item-key': 'itemKey',
  'text-field': 'textField',
  'description-field': 'descriptionField',
} as const;

export const WAR_DATA_LIST_EVENT_NAMES = {
  element: {
    selectionChange: 'war-selection-change',
    sortChange: 'war-sort-change',
    filterChange: 'war-filter-change',
    pageChange: 'war-page-change',
    itemActivate: 'war-item-activate',
    stateChange: 'war-state-change',
  },
  react: {
    selectionChange: 'onSelectionChange',
    sortChange: 'onSortChange',
    filterChange: 'onFilterChange',
    pageChange: 'onPageChange',
    itemActivate: 'onItemActivate',
    stateChange: 'onStateChange',
  },
  vue: {
    selectionChange: 'update:selection',
    sortChange: 'update:sort',
    filterChange: 'update:filter',
    pageChange: 'update:page',
    itemActivate: 'item-activate',
    stateChange: 'update:state',
  },
  angular: {
    selectionChange: 'selectionChange',
    sortChange: 'sortChange',
    filterChange: 'filterChange',
    pageChange: 'pageChange',
    itemActivate: 'itemActivate',
    stateChange: 'stateChange',
  },
  svelte: {
    selectionChange: 'onselectionchange',
    sortChange: 'onsortchange',
    filterChange: 'onfilterchange',
    pageChange: 'onpagechange',
    itemActivate: 'onitemactivate',
    stateChange: 'onstatechange',
  },
  solid: {
    selectionChange: 'onSelectionChange',
    sortChange: 'onSortChange',
    filterChange: 'onFilterChange',
    pageChange: 'onPageChange',
    itemActivate: 'onItemActivate',
    stateChange: 'onStateChange',
  },
} as const;

export type WarDataListFramework = keyof typeof WAR_DATA_LIST_EVENT_NAMES;
export type WarDataListEventKind =
  keyof typeof WAR_DATA_LIST_EVENT_NAMES.element;

export interface WarDataListNormalizedEvent<T = unknown> {
  type: WarDataListEventKind;
  name: string;
  value: T;
  previousValue: T;
  reason: string;
  source: WarDataListFramework;
  cancelable: boolean;
  defaultPrevented: boolean;
  preventDefault(): void;
}

export function normalizeEvent<T>(
  framework: WarDataListFramework,
  type: WarDataListEventKind,
  detail: { value: T; previousValue: T; reason?: string },
  cancelable = false,
): WarDataListNormalizedEvent<T> {
  const event: WarDataListNormalizedEvent<T> = {
    type,
    name: WAR_DATA_LIST_EVENT_NAMES[framework][type],
    value: detail.value,
    previousValue: detail.previousValue,
    reason: detail.reason ?? 'user',
    source: framework,
    cancelable,
    defaultPrevented: false,
    preventDefault() {
      if (cancelable) event.defaultPrevented = true;
    },
  };
  return event;
}

/** Registers a custom element once, even when two bundles race (F02). */
export function defineOnce(
  registry: Pick<CustomElementRegistry, 'get' | 'define'>,
  tag: string,
  ctor: CustomElementConstructor,
): boolean {
  if (registry.get(tag)) return false;
  registry.define(tag, ctor);
  return true;
}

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
  const visible = () => {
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
  };
  const actions = {
    select(id: unknown) {
      if (mode === 'none') return;
      const has = state.selection.includes(id);
      state = {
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
    },
    sortBy(field: string) {
      const same = state.sort?.field === field;
      state = {
        ...state,
        sort: {
          field,
          direction: same && state.sort?.direction === 'asc' ? 'desc' : 'asc',
        },
      };
    },
    setFilter(filter: string) {
      state = { ...state, filter, active: 0 };
    },
    move(delta: number) {
      const max = visible().length - 1;
      state = {
        ...state,
        active: Math.max(0, Math.min(max, state.active + delta)),
      };
    },
  };
  return {
    get state() {
      return state;
    },
    visible,
    actions,
    getListProps(user: { onKeyDown?: (event: { key: string }) => void } = {}) {
      return {
        role: mode === 'none' ? 'list' : 'listbox',
        'aria-multiselectable': mode === 'multiple' ? 'true' : undefined,
        onKeyDown: mergeListHandlers(
          user.onKeyDown,
          (event: { key: string }) => {
            if (event.key === 'ArrowDown') actions.move(1);
            else if (event.key === 'ArrowUp') actions.move(-1);
          },
        ),
      };
    },
    getItemProps(
      index: number,
      user: { onClick?: (event: unknown) => void } = {},
    ) {
      const item = visible()[index];
      const id = item?.[key];
      return {
        role: mode === 'none' ? 'listitem' : 'option',
        'aria-selected': state.selection.includes(id),
        tabIndex: state.active === index ? 0 : -1,
        onClick: mergeListHandlers(user.onClick, () => actions.select(id)),
      };
    },
  };
}

/** Banana-box helper: `[(selection)]` is `[selection]` plus `(selectionChange)` (F06). */
export function bananaBinding(name: string) {
  return { input: name, output: `${name}Change` };
}

export interface WarDataListSignal<T> {
  (): T;
  set(value: T): void;
  subscribe(listener: (value: T) => void): () => void;
}

/** Tiny signal used by the Angular/Solid recipes (F07, F09). */
export function createSignal<T>(initial: T): WarDataListSignal<T> {
  let value = initial;
  const listeners = new Set<(value: T) => void>();
  const read = (() => value) as WarDataListSignal<T>;
  read.set = (next) => {
    if (Object.is(next, value)) return;
    value = next;
    for (const listener of [...listeners]) listener(next);
  };
  read.subscribe = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };
  return read;
}

export function createComputed<T>(
  sources: readonly WarDataListSignal<unknown>[],
  compute: () => T,
): WarDataListSignal<T> {
  const out = createSignal(compute());
  for (const source of sources) source.subscribe(() => out.set(compute()));
  return out;
}

/** Keys whose rows changed between two item arrays: drives row-level updates (F09). */
export function changedKeys(
  before: readonly Record<string, unknown>[],
  after: readonly Record<string, unknown>[],
  key = 'id',
): unknown[] {
  const old = new Map(before.map((item) => [item[key], item]));
  const changed: unknown[] = [];
  for (const item of after)
    if (old.get(item[key]) !== item) changed.push(item[key]);
  return changed;
}

export interface WarDataListItemContext<T = unknown> {
  item: T;
  index: number;
  selected: boolean;
  active: boolean;
}

/** One context shape for every framework template mechanism (F10). */
export function itemContext<T>(
  item: T,
  index: number,
  selection: readonly unknown[],
  activeIndex: number,
  key: (item: T) => unknown,
): WarDataListItemContext<T> {
  return {
    item,
    index,
    selected: selection.includes(key(item)),
    active: index === activeIndex,
  };
}

export const WAR_DATA_LIST_TEMPLATE_SYNTAX: Record<
  WarDataListFramework,
  string
> = {
  element: '<template slot="item">',
  react: 'renderItem={(ctx) => ...}',
  vue: '<template #item="ctx">',
  angular: '<ng-template warDataListItem let-ctx>',
  svelte: '{#snippet item(ctx)}',
  solid: '{(ctx) => ...}',
};

export interface WarDataListApiTarget {
  scrollToKey(key: unknown, align?: 'start' | 'center' | 'end'): void;
  focusKey(key: unknown): void;
  selectAll(): void;
  clearSelection(): void;
  refresh(): void;
  getState(): unknown;
}

/** The imperative surface exposed through refs in every adapter (F11). */
export function createListApi(target: WarDataListApiTarget) {
  return {
    scrollToItem(key: unknown, align: 'start' | 'center' | 'end' = 'start') {
      target.scrollToKey(key, align);
      target.focusKey(key);
    },
    focusItem: (key: unknown) => target.focusKey(key),
    selectAll: () => target.selectAll(),
    clearSelection: () => target.clearSelection(),
    refresh: () => target.refresh(),
    getState: () => target.getState(),
  };
}

export interface WarDataListFormRules {
  required?: boolean;
  minSelected?: number;
  maxSelected?: number;
}

export interface WarDataListFormValidity {
  valid: boolean;
  flags: {
    valueMissing: boolean;
    rangeUnderflow: boolean;
    rangeOverflow: boolean;
  };
  message: string;
}

export function validateSelection(
  count: number,
  rules: WarDataListFormRules,
): WarDataListFormValidity {
  const valueMissing = !!rules.required && count === 0;
  const rangeUnderflow =
    rules.minSelected !== undefined && count > 0 && count < rules.minSelected;
  const rangeOverflow =
    rules.maxSelected !== undefined && count > rules.maxSelected;
  const message = valueMissing
    ? 'Select at least one item.'
    : rangeUnderflow
      ? `Select at least ${rules.minSelected} items.`
      : rangeOverflow
        ? `Select at most ${rules.maxSelected} items.`
        : '';
  return {
    valid: !message,
    flags: { valueMissing, rangeUnderflow, rangeOverflow },
    message,
  };
}

/** Form-field state: value, validity, dirty, touched, disabled, reset (F13). */
export function createFormField(
  rules: WarDataListFormRules = {},
  initial: readonly unknown[] = [],
) {
  let value: readonly unknown[] = initial;
  let touched = false;
  let disabled = false;
  const snapshot = () => ({
    value,
    touched,
    disabled,
    dirty:
      value.length !== initial.length || value.some((v, i) => v !== initial[i]),
    ...validateSelection(value.length, rules),
  });
  return {
    snapshot,
    setValue(next: readonly unknown[]) {
      if (!disabled) value = next;
    },
    blur() {
      touched = true;
    },
    setDisabled(next: boolean) {
      disabled = next;
    },
    reset() {
      value = initial;
      touched = false;
    },
    formValue: () => value.map(String).join(','),
  };
}

export interface WarDataListUrlSyncOptions {
  keys?: readonly ('sort' | 'filter' | 'page' | 'selection')[];
  prefix?: string;
  mode?: 'push' | 'replace';
}

export type WarDataListUrlState = Partial<
  Pick<WarDataListCoreState, 'filter' | 'page'> & {
    sort: string;
    selection: string[];
  }
>;

export function serializeListState(
  state: WarDataListUrlState,
  options: WarDataListUrlSyncOptions = {},
): string {
  const prefix = options.prefix ?? '';
  const keys = options.keys ?? ['sort', 'filter', 'page', 'selection'];
  const params = new URLSearchParams();
  for (const name of keys) {
    const value = state[name];
    if (
      value === undefined ||
      value === '' ||
      (Array.isArray(value) && !value.length)
    )
      continue;
    params.set(
      prefix + name,
      Array.isArray(value) ? value.join(',') : String(value),
    );
  }
  return params.toString();
}

export function parseListState(
  query: string,
  options: WarDataListUrlSyncOptions = {},
): WarDataListUrlState {
  const prefix = options.prefix ?? '';
  const keys = options.keys ?? ['sort', 'filter', 'page', 'selection'];
  const params = new URLSearchParams(query);
  const out: WarDataListUrlState = {};
  for (const name of keys) {
    const raw = params.get(prefix + name);
    if (raw === null) continue;
    if (name === 'page') {
      const page = Number(raw);
      if (Number.isInteger(page) && page >= 1) out.page = page;
    } else if (name === 'selection')
      out.selection = raw.split(',').filter(Boolean);
    else if (name === 'sort') out.sort = raw;
    else out.filter = raw;
  }
  return out;
}

export interface WarDataListHistoryLike {
  push(query: string): void;
  replace(query: string): void;
}

/** Router adapter: debounces typing into one history entry (F14). */
export function createHistoryAdapter(
  history: WarDataListHistoryLike,
  options: WarDataListUrlSyncOptions & {
    debounceMs?: number;
    schedule?: (run: () => void, ms: number) => unknown;
    cancel?: (handle: unknown) => void;
  } = {},
) {
  const schedule = options.schedule ?? ((run, ms) => setTimeout(run, ms));
  const cancel =
    options.cancel ??
    ((handle) => clearTimeout(handle as ReturnType<typeof setTimeout>));
  let pending: unknown;
  let last = '';
  const write = (state: WarDataListUrlState, force: boolean) => {
    const query = serializeListState(state, options);
    if (query === last && !force) return;
    last = query;
    if (options.mode === 'replace') history.replace(query);
    else history.push(query);
  };
  return {
    update(state: WarDataListUrlState, immediate = true) {
      if (pending !== undefined) cancel(pending);
      pending = undefined;
      if (immediate || !options.debounceMs) write(state, false);
      else
        pending = schedule(() => {
          pending = undefined;
          write(state, false);
        }, options.debounceMs);
    },
    read: (query: string) => parseListState(query, options),
  };
}

/** Server-safe markup: items and ARIA roles exist before any script runs (F15). */
export function renderListToString(
  items: readonly Record<string, unknown>[],
  options: {
    textField?: string;
    itemKey?: string;
    idPrefix?: string;
    selectable?: boolean;
  } = {},
): string {
  const text = options.textField ?? 'name';
  const key = options.itemKey ?? 'id';
  const prefix = options.idPrefix ?? 'war-dl';
  const escape = (value: unknown) =>
    String(value).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const role = options.selectable ? 'listbox' : 'list';
  const itemRole = options.selectable ? 'option' : 'listitem';
  const rows = items
    .map(
      (item, i) =>
        `<li role="${itemRole}" id="${escape(`${prefix}-${str(item[key] ?? i)}`)}">${escape(item[text] ?? '')}</li>`,
    )
    .join('');
  return `<ul role="${role}" id="${escape(prefix)}">${rows}</ul>`;
}

export interface WarDataListSnapshot {
  version: 1;
  takenAt: number;
  state: { items: readonly Record<string, unknown>[]; query: string };
}

export function serializeSnapshot(
  items: readonly Record<string, unknown>[],
  state: WarDataListUrlState,
  now = Date.now(),
): string {
  return JSON.stringify({
    version: 1,
    takenAt: now,
    state: { items, query: serializeListState(state) },
  } satisfies WarDataListSnapshot);
}

export function restoreSnapshot(
  json: string,
  staleTimeMs = 0,
  now = Date.now(),
):
  | {
      items: readonly Record<string, unknown>[];
      state: WarDataListUrlState;
      stale: boolean;
    }
  | undefined {
  try {
    const parsed = JSON.parse(json) as Partial<WarDataListSnapshot>;
    if (parsed.version !== 1 || !parsed.state) return undefined;
    return {
      items: parsed.state.items,
      state: parseListState(parsed.state.query),
      stale: staleTimeMs > 0 && now - (parsed.takenAt ?? 0) > staleTimeMs,
    };
  } catch {
    return undefined;
  }
}

export interface WarDataListStoreBinding<S> {
  dispatch(action: { type: string; payload?: unknown }): void;
  undo(): boolean;
  redo(): boolean;
  getState(): S;
  readonly log: readonly { type: string; payload?: unknown }[];
}

/** Connects the list to any reducer-style store with undo/redo (F17). */
export function createStoreBinding<S>(
  initial: S,
  reducer: (state: S, action: { type: string; payload?: unknown }) => S,
  onChange?: (state: S, reason: 'store') => void,
): WarDataListStoreBinding<S> {
  const past: S[] = [];
  let future: S[] = [];
  let state = initial;
  const log: { type: string; payload?: unknown }[] = [];
  return {
    log,
    getState: () => state,
    dispatch(action) {
      past.push(state);
      future = [];
      state = reducer(state, action);
      log.push(action);
      onChange?.(state, 'store');
    },
    undo() {
      const previous = past.pop();
      if (previous === undefined) return false;
      future.push(state);
      state = previous;
      onChange?.(state, 'store');
      return true;
    },
    redo() {
      const next = future.pop();
      if (next === undefined) return false;
      past.push(state);
      state = next;
      onChange?.(state, 'store');
      return true;
    },
  };
}

export const WAR_DATA_LIST_THEME_TOKENS = [
  '--war-list-item-background',
  '--war-list-item-selected-background',
  '--war-list-focus-ring',
  '--war-list-gap',
] as const;

export const WAR_DATA_LIST_PARTS = ['item', 'item-selected', 'empty'] as const;

/** Builds the CSS applied identically to the element and any adapter (F18). */
export function themeCss(
  tokens: Partial<Record<(typeof WAR_DATA_LIST_THEME_TOKENS)[number], string>>,
  unstyled = false,
): string {
  const lines = Object.entries(tokens).map(
    ([name, value]) => `${name}: ${value};`,
  );
  const base = unstyled
    ? 'war-data-list::part(item) { background: none; border: 0; } war-data-list:focus-visible { outline: auto; }'
    : '';
  return `war-data-list { ${lines.join(' ')} } ${base}`.trim();
}

export interface WarDataListPackageInfo {
  sideEffects?: boolean | string[];
  dependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
  exports?: Record<string, unknown>;
}

export interface WarDataListAuditResult {
  ok: boolean;
  findings: string[];
}

const TELEMETRY = /telemetry|analytics|segment|sentry|mixpanel|posthog/i;

/** Dependency-light and zero-telemetry audit of a package manifest (F19). */
export function auditPackage(
  info: WarDataListPackageInfo,
): WarDataListAuditResult {
  const findings: string[] = [];
  if (info.sideEffects === undefined)
    findings.push('sideEffects flag is missing');
  if (info.dependencies && Object.keys(info.dependencies).length > 2)
    findings.push('more than two runtime dependencies');
  for (const name of Object.keys({
    ...info.dependencies,
    ...info.peerDependencies,
  }))
    if (TELEMETRY.test(name))
      findings.push(`telemetry-like dependency: ${name}`);
  if (!info.exports || !('.' in info.exports))
    findings.push('exports map has no root entry');
  return { ok: findings.length === 0, findings };
}

export interface WarDataListScenario {
  name: string;
  run(adapter: WarDataListConformanceAdapter): void;
  expected: WarDataListCoreStateLike;
}
export type WarDataListCoreStateLike = Record<string, unknown>;
export interface WarDataListConformanceAdapter {
  name: string;
  select(key: unknown): void;
  sortBy(field: string): void;
  setFilter(text: string): void;
  snapshot(): WarDataListCoreStateLike;
}

export interface WarDataListScenarioResult {
  adapter: string;
  scenario: string;
  passed: boolean;
  diff: { key: string; expected: unknown; actual: unknown }[];
}

/** Runs one scenario against an adapter and compares state snapshots (F20). */
export function runListScenario(
  adapter: WarDataListConformanceAdapter,
  scenario: WarDataListScenario,
): WarDataListScenarioResult {
  scenario.run(adapter);
  const actual = adapter.snapshot();
  const diff = Object.keys(scenario.expected)
    .filter(
      (k) => JSON.stringify(actual[k]) !== JSON.stringify(scenario.expected[k]),
    )
    .map((k) => ({
      key: k,
      expected: scenario.expected[k],
      actual: actual[k],
    }));
  return {
    adapter: adapter.name,
    scenario: scenario.name,
    passed: !diff.length,
    diff,
  };
}

export function runMatrix(
  adapters: readonly (() => WarDataListConformanceAdapter)[],
  scenarios: readonly WarDataListScenario[],
): WarDataListScenarioResult[] {
  return adapters.flatMap((make) =>
    scenarios.map((s) => runListScenario(make(), s)),
  );
}
