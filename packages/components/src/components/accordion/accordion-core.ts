/** DOM-free accordion state engine shared by every adapter. */
export type WarAccordionCoreMode = 'single' | 'multiple';
export type WarAccordionCoreValue = string | null | string[];
export interface WarAccordionCoreOptions {
  mode?: WarAccordionCoreMode;
  collapsible?: boolean;
  /** Controlled value; when set it replaces the internal state. */
  value?: WarAccordionCoreValue;
  defaultValue?: WarAccordionCoreValue;
  disabledItems?: readonly string[];
}
export interface WarAccordionCoreState {
  mode: WarAccordionCoreMode;
  value: WarAccordionCoreValue;
  expanded: string[];
  disabled: string[];
  items: string[];
}
export interface WarAccordionCoreChange {
  state: WarAccordionCoreState;
  itemId: string;
  source: 'user' | 'api';
}
export interface WarAccordionCore {
  registerItem(id: string, options?: { disabled?: boolean }): void;
  unregisterItem(id: string): void;
  toggle(id: string, source?: 'user' | 'api'): boolean;
  expand(id: string, source?: 'user' | 'api'): boolean;
  collapse(id: string, source?: 'user' | 'api'): boolean;
  setDisabled(ids: readonly string[]): void;
  setValue(value: WarAccordionCoreValue): void;
  getState(): WarAccordionCoreState;
  subscribe(listener: (change: WarAccordionCoreChange) => void): () => void;
  destroy(): void;
}

const list = (value: WarAccordionCoreValue | undefined): string[] =>
  value === undefined || value === null
    ? []
    : Array.isArray(value)
      ? [...value]
      : [value];

interface CoreStore {
  mode: WarAccordionCoreMode;
  collapsible: boolean;
  expanded: string[];
  items: Set<string>;
  disabled: Set<string>;
  listeners: Set<(change: WarAccordionCoreChange) => void>;
}

/** Returns a plain snapshot of the core store. */
function getCoreState(store: CoreStore): WarAccordionCoreState {
  return {
    mode: store.mode,
    value: store.mode === 'single' ? (store.expanded[0] ?? null) : [...store.expanded],
    expanded: [...store.expanded],
    disabled: [...store.disabled],
    items: [...store.items],
  };
}

/** Opens or closes one item and notifies the listeners. */
function setCoreItem(store: CoreStore, id: string, open: boolean, source: 'user' | 'api'): boolean {
  const { expanded } = store;
  if (store.disabled.has(id) || expanded.includes(id) === open) return false;
  if (!open && !store.collapsible && expanded.length === 1) return false;
  store.expanded = open
    ? store.mode === 'single'
      ? [id]
      : [...expanded, id]
    : expanded.filter((entry) => entry !== id);
  const change = { state: getCoreState(store), itemId: id, source };
  for (const listener of [...store.listeners]) listener(change);
  return true;
}

/** Runs create accordion core. */
export function createAccordionCore(
  options: WarAccordionCoreOptions = {},
): WarAccordionCore {
  const mode = options.mode ?? 'single';
  const expanded = list(options.value ?? options.defaultValue);
  const store: CoreStore = {
    mode,
    collapsible: options.collapsible ?? true,
    expanded: mode === 'single' ? expanded.slice(0, 1) : expanded,
    items: new Set<string>(),
    disabled: new Set(options.disabledItems ?? []),
    listeners: new Set<(change: WarAccordionCoreChange) => void>(),
  };
  return {
    registerItem(id, itemOptions = {}) {
      store.items.add(id);
      if (itemOptions.disabled) store.disabled = new Set([...store.disabled, id]);
    },
    unregisterItem(id) {
      store.items.delete(id);
      store.expanded = store.expanded.filter((entry) => entry !== id);
    },
    toggle: (id, source = 'api') => setCoreItem(store, id, !store.expanded.includes(id), source),
    expand: (id, source = 'api') => setCoreItem(store, id, true, source),
    collapse: (id, source = 'api') => setCoreItem(store, id, false, source),
    setDisabled(ids) {
      store.disabled = new Set(ids);
    },
    setValue(value) {
      store.expanded = list(value);
      if (mode === 'single') store.expanded = store.expanded.slice(0, 1);
    },
    getState: () => getCoreState(store),
    subscribe(listener) {
      store.listeners.add(listener);
      return () => {
        store.listeners.delete(listener);
      };
    },
    destroy() {
      store.listeners.clear();
      store.items.clear();
    },
  };
}
