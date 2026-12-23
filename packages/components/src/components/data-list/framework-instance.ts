/** Opt-in framework-integration helpers for WarDataList (area A13). Pure, no DOM or framework imports. */

export function str(value: unknown): string {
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


type CoreInternals = {
  state: WarDataListCoreState;
  listeners: Set<(state: WarDataListCoreState) => void>;
  host?: Element;
  element?: Element;
  destroyed: boolean;
};

/** Warns for every duplicated item key in the state. */
function warnDuplicateKeys(internals: CoreInternals, key: string, options: WarDataListCoreOptions): void {
  const seen = new Set<unknown>();
  for (const item of internals.state.items) {
    if (seen.has(item[key]))
      options.warn?.(`Duplicate itemKey "${String(item[key])}"`);
    seen.add(item[key]);
  }
}

/** Creates the element inside the target and stores it. */
function mountElement(internals: CoreInternals, key: string, target: Element): void {
  internals.destroyed = false;
  internals.host = target;
  internals.element = target.ownerDocument.createElement('war-data-list');
  internals.element.setAttribute('item-key', key);
  target.append(internals.element);
}

/** Removes the element and clears listeners. */
function destroyElement(internals: CoreInternals): void {
  internals.element?.remove();
  internals.element = undefined;
  internals.host = undefined;
  internals.listeners.clear();
  internals.destroyed = true;
}

/** Merges a patch into the state and notifies listeners when it changed. */
function applyStatePatch(internals: CoreInternals, key: string, options: WarDataListCoreOptions, patch: Partial<WarDataListCoreState>): void {
  if (internals.destroyed) return;
  const next = { ...internals.state, ...patch };
  const changed = (
    Object.keys(patch) as (keyof WarDataListCoreState)[]
  ).some((name) => patch[name] !== internals.state[name]);
  if (!changed) return;
  internals.state = next;
  if (patch.items) warnDuplicateKeys(internals, key, options);
  options.onStateChange?.(internals.state);
  for (const listener of [...internals.listeners]) listener(internals.state);
}

/** Framework-agnostic core: owns state; adapters only wrap this object. */
export function createDataList(
  options: WarDataListCoreOptions = {},
): WarDataListCore {
  const internals: CoreInternals = {
    state: {
      items: options.items ?? [],
      selection: [],
      filter: '',
      page: 1,
    },
    listeners: new Set(),
    destroyed: false,
  };
  const key = options.itemKey ?? 'id';
  warnDuplicateKeys(internals, key, options);
  return {
    get mounted() {
      return internals.element !== undefined;
    },
    mount(target) {
      if (internals.destroyed || internals.host === target) return;
      if (internals.host) this.destroy();
      mountElement(internals, key, target);
    },
    destroy: () => destroyElement(internals),
    getState: () => internals.state,
    setState: (patch) => applyStatePatch(internals, key, options, patch),
    subscribe(listener) {
      internals.listeners.add(listener);
      return () => internals.listeners.delete(listener);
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
