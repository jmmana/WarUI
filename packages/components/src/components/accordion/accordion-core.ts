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

export function createAccordionCore(
  options: WarAccordionCoreOptions = {},
): WarAccordionCore {
  const mode = options.mode ?? 'single';
  const collapsible = options.collapsible ?? true;
  let expanded = list(options.value ?? options.defaultValue);
  if (mode === 'single') expanded = expanded.slice(0, 1);
  const items = new Set<string>();
  let disabled = new Set(options.disabledItems ?? []);
  const listeners = new Set<(change: WarAccordionCoreChange) => void>();

  const state = (): WarAccordionCoreState => ({
    mode,
    value: mode === 'single' ? (expanded[0] ?? null) : [...expanded],
    expanded: [...expanded],
    disabled: [...disabled],
    items: [...items],
  });
  const notify = (itemId: string, source: 'user' | 'api'): void => {
    const change = { state: state(), itemId, source };
    for (const listener of [...listeners]) listener(change);
  };
  const set = (id: string, open: boolean, source: 'user' | 'api'): boolean => {
    if (disabled.has(id) || expanded.includes(id) === open) return false;
    if (!open && !collapsible && expanded.length === 1) return false;
    expanded = open
      ? mode === 'single'
        ? [id]
        : [...expanded, id]
      : expanded.filter((entry) => entry !== id);
    notify(id, source);
    return true;
  };
  return {
    registerItem(id, itemOptions = {}) {
      items.add(id);
      if (itemOptions.disabled) disabled = new Set([...disabled, id]);
    },
    unregisterItem(id) {
      items.delete(id);
      expanded = expanded.filter((entry) => entry !== id);
    },
    toggle: (id, source = 'api') => set(id, !expanded.includes(id), source),
    expand: (id, source = 'api') => set(id, true, source),
    collapse: (id, source = 'api') => set(id, false, source),
    setDisabled(ids) {
      disabled = new Set(ids);
    },
    setValue(value) {
      expanded = list(value);
      if (mode === 'single') expanded = expanded.slice(0, 1);
    },
    getState: state,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    destroy() {
      listeners.clear();
      items.clear();
    },
  };
}
