/** Kinds of internal state transition a state reducer can intercept. */
export type StateChangeAction =
  | 'open'
  | 'close'
  | 'select'
  | 'deselect'
  | 'input'
  | 'clear'
  | 'highlight'
  | 'blur';

/** The slice of state a reducer sees and can change. */
export interface WarComboBoxState {
  open: boolean;
  inputValue: string;
  highlightedIndex: number;
  value: unknown;
}

export interface StateChangeEvent {
  type: StateChangeAction;
  /** What the component was about to do. */
  changes: Partial<WarComboBoxState>;
}

export type WarComboBoxStateReducer = (
  state: WarComboBoxState,
  action: StateChangeEvent,
) => Partial<WarComboBoxState>;

/** Operations a middleware can wrap. */
export type MiddlewareOperation = 'filter' | 'select' | 'open' | 'create';

export interface MiddlewareContext<T = unknown> {
  operation: MiddlewareOperation;
  /** The operation's input: the query, the chosen option, the open flag or the new text. */
  input: T;
  /** The result so far. A middleware may replace it. */
  result: unknown;
  /** Set to `true` by a middleware that handled the operation itself. */
  stopped: boolean;
}

export type WarComboBoxMiddleware = (
  ctx: MiddlewareContext,
  next: () => void,
) => void;

/** Runs `list` as an ordered `(ctx, next)` chain ending in `last`. */
export function composeMiddleware(
  list: readonly WarComboBoxMiddleware[],
): (ctx: MiddlewareContext, last: () => void) => void {
  return (ctx, last) => {
    const dispatch = (i: number): void => {
      const layer = list[i];
      if (!layer) {
        last();
        return;
      }
      let called = false;
      layer(ctx, () => {
        if (called) return;
        called = true;
        dispatch(i + 1);
      });
      if (!called) ctx.stopped = true;
    };
    dispatch(0);
  };
}

/** What a plugin gets in `setup`. */
export interface PluginContext {
  host: HTMLElement & Record<string, unknown>;
  options: Record<string, unknown>;
}

export interface WarComboBoxPlugin {
  name: string;
  version: string;
  options?: Record<string, unknown>;
  middleware?: readonly WarComboBoxMiddleware[];
  /** Runs when the plugin is installed. May return its teardown. */
  setup?: (ctx: PluginContext) => void | (() => void);
  teardown?: (ctx: PluginContext) => void;
}

/** Validates and freezes a plugin definition. */
export function defineWarComboBoxPlugin(
  plugin: WarComboBoxPlugin,
): WarComboBoxPlugin {
  if (!plugin.name || !/^[a-z][\w-]*$/i.test(plugin.name))
    throw new Error('A plugin needs a name made of letters, digits and dashes');
  if (!/^\d+\.\d+\.\d+/.test(plugin.version))
    throw new Error(`Plugin ${plugin.name} needs a semver version`);
  return Object.freeze({ ...plugin });
}

/** One entry of the devtools trace. */
export interface DebugEntry {
  seq: number;
  kind: 'event' | 'reducer' | 'middleware' | 'plugin';
  name: string;
  data: unknown;
}

/** Local-only recorder behind `inspect()`. It never leaves the page. */
export class DebugLog {
  entries: DebugEntry[] = [];
  snapshots: WarComboBoxState[] = [];
  paused = false;
  private seq = 0;

  record(
    kind: DebugEntry['kind'],
    name: string,
    data: unknown,
  ): DebugEntry | undefined {
    if (this.paused) return undefined;
    const entry = { seq: ++this.seq, kind, name, data };
    this.entries.push(entry);
    if (this.entries.length > 500) this.entries.shift();
    return entry;
  }

  snapshot(state: WarComboBoxState): void {
    if (this.paused) return;
    this.snapshots.push({ ...state });
    if (this.snapshots.length > 100) this.snapshots.shift();
  }

  clear(): void {
    this.entries = [];
    this.snapshots = [];
  }

  export(): string {
    return JSON.stringify(
      { entries: this.entries, snapshots: this.snapshots },
      null,
      2,
    );
  }
}

/** Names the group an item belongs to: "Recent" when it was chosen lately. */
function resolveRecentGroup(
  host: Record<string, unknown>,
  item: unknown,
  recent: readonly unknown[],
): string {
  const key = typeof host['textField'] === 'string' ? host['textField'] : '';
  const raw = (item as Record<string, unknown> | undefined)?.[key] ?? item;
  const text = typeof raw === 'string' ? raw : JSON.stringify(raw);
  return recent.includes(text) ? 'Recent' : 'All';
}

/** Reads the value that a war-change event added, or the single value. */
function resolveChangedValue(e: Event): unknown {
  const detail = (e as CustomEvent<{ value: unknown; added?: unknown[] }>)
    .detail;
  const list: unknown[] | undefined = Array.isArray(detail.value)
    ? (detail.value as unknown[])
    : undefined;
  return list ? (detail.added?.[0] ?? list.at(-1)) : detail.value;
}

/** Reference plugin: pins what was chosen recently into a "Recent" group. */
export function getRecentSelections(
  options: {
    max?: number;
    storage?: 'memory' | 'localStorage';
    key?: string;
  } = {},
): WarComboBoxPlugin {
  const max = Math.max(1, options.max ?? 3);
  const key = options.key ?? 'war-combo-recent';
  let recent: unknown[] = [];
  return defineWarComboBoxPlugin({
    name: 'recentSelections',
    version: '1.0.0',
    options: { max, storage: options.storage ?? 'memory' },
    setup: ({ host }) => {
      if (options.storage === 'localStorage') {
        try {
          recent = JSON.parse(localStorage.getItem(key) ?? '[]') as unknown[];
        } catch {
          recent = [];
        }
      }
      const previous: unknown = host.groupBy;
      host.groupBy = (item: unknown): string =>
        resolveRecentGroup(host, item, recent);
      const remember = (e: Event): void => {
        const value = resolveChangedValue(e);
        if (value === null || value === undefined) return;
        recent = [value, ...recent.filter((v) => v !== value)].slice(0, max);
        if (options.storage === 'localStorage')
          localStorage.setItem(key, JSON.stringify(recent));
        (host as unknown as { requestUpdate(): void }).requestUpdate();
      };
      host.addEventListener('war-change', remember);
      return () => {
        host.removeEventListener('war-change', remember);
        host.groupBy = previous;
      };
    },
  });
}

/** Reference plugin: lets every group fold. */
export function groupCollapse(): WarComboBoxPlugin {
  return defineWarComboBoxPlugin({
    name: 'groupCollapse',
    version: '1.0.0',
    setup: ({ host }) => {
      const before = host.collapsibleGroups;
      host.collapsibleGroups = true;
      return () => {
        host.collapsibleGroups = before;
      };
    },
  });
}

/** Keeps the public name `recentSelections` for existing imports. */
export { getRecentSelections as recentSelections };
