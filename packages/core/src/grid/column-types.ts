/**
 * GRID-A07-F02, F13, F28: default column definition, named reusable column
 * types and runtime column updates with development validation.
 */

export type ColumnTypeDef = Readonly<Record<string, unknown>> & {
  /** Another type this one builds on; the base is never mutated. */
  readonly extends?: string;
};

export type ColumnSpec = Readonly<Record<string, unknown>> & {
  readonly id: string;
  readonly type?: string | readonly string[];
};

export interface ColumnChange {
  readonly reason: 'set' | 'update' | 'default';
  /** Ids whose effective definition changed, so only their cells need redrawing. */
  readonly changed: readonly string[];
}

export interface ColumnSetOptions {
  readonly columns: readonly ColumnSpec[];
  readonly defaultColumn?: Readonly<Record<string, unknown>>;
  readonly columnTypes?: Readonly<Record<string, ColumnTypeDef>>;
  /** Object properties that are merged key by key instead of replaced. */
  readonly deepMerge?: readonly string[];
  readonly onWarning?: (message: string) => void;
  readonly onColumnsChange?: (change: ColumnChange) => void;
}

export interface ColumnUserState {
  readonly width?: number;
  readonly pinned?: 'left' | 'right';
  readonly hidden?: boolean;
  readonly sort?: 'asc' | 'desc';
}

export interface ColumnSet {
  /** Effective definitions in the user's order. */
  getColumns(): readonly ColumnSpec[];
  getEffectiveColumnDef(id: string): ColumnSpec | undefined;
  setColumns(
    columns: readonly ColumnSpec[],
    options?: { readonly preserveState?: boolean },
  ): void;
  updateColumn(id: string, patch: Readonly<Record<string, unknown>>): void;
  setDefaultColumn(defaults: Readonly<Record<string, unknown>>): void;
  /** Records what the user changed (resize, pin, sort), kept across updates. */
  setState(id: string, state: ColumnUserState): void;
  getState(): Readonly<Record<string, ColumnUserState>>;
  moveColumn(id: string, toIndex: number): void;
}

const builtInDefaults = Object.freeze({
  width: 150,
  minWidth: 48,
  sortable: false,
  resizable: false,
});

/** Built-in column types, extendable through `extends`. */
export const builtInColumnTypes: Readonly<Record<string, ColumnTypeDef>> =
  Object.freeze({
    text: Object.freeze({}),
    number: Object.freeze({ align: 'end', width: 110 }),
    currency: Object.freeze({ extends: 'number', width: 130 }),
    date: Object.freeze({ width: 130 }),
    image: Object.freeze({ width: 90, sortable: false }),
    rating: Object.freeze({ extends: 'number', width: 140 }),
    progress: Object.freeze({ extends: 'number', width: 160 }),
    custom: Object.freeze({}),
  });

const globalTypes = new Map<string, ColumnTypeDef>();

/** Registers a type for every grid; a grid's own `columnTypes` override it. */
export function registerColumnType(
  name: string,
  def: ColumnTypeDef,
): () => void {
  globalTypes.set(name, Object.freeze({ ...def }));
  return () => void globalTypes.delete(name);
}

const isPlain = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' &&
  value !== null &&
  Object.getPrototypeOf(value) === Object.prototype;

export function createColumnSet(options: ColumnSetOptions): ColumnSet {
  const warn = options.onWarning ?? ((message) => console.warn(message));
  const deep = new Set(options.deepMerge ?? []);
  let columns = [...options.columns];
  let defaults = options.defaultColumn ?? {};
  let order = columns.map((column) => column.id);
  const state = new Map<string, ColumnUserState>();
  const warned = new Set<string>();
  let cache = new Map<string, ColumnSpec>();

  const merge = (
    target: Record<string, unknown>,
    source: Readonly<Record<string, unknown>>,
  ) => {
    for (const [key, value] of Object.entries(source)) {
      if (key === 'extends' || value === undefined) continue;
      const previous = target[key];
      target[key] =
        deep.has(key) && isPlain(previous) && isPlain(value)
          ? { ...previous, ...value }
          : value;
    }
  };

  const applyType = (
    target: Record<string, unknown>,
    name: string,
    seen: Set<string>,
  ) => {
    const own = options.columnTypes?.[name] ?? globalTypes.get(name);
    const def = own ?? builtInColumnTypes[name];
    if (!def) {
      if (!warned.has(name)) {
        warned.add(name);
        warn(`Unknown column type "${name}"; using "text".`);
      }
      return;
    }
    const key = `${own ? 'own:' : 'builtin:'}${name}`;
    if (seen.has(key)) return;
    seen.add(key);
    // A grid type may extend the built-in type of the same name.
    if (def.extends) {
      if (def.extends === name && builtInColumnTypes[name])
        merge(target, builtInColumnTypes[name]);
      else applyType(target, def.extends, seen);
    }
    merge(target, def);
  };

  const resolve = (column: ColumnSpec): ColumnSpec => {
    const result: Record<string, unknown> = { ...builtInDefaults };
    merge(result, defaults);
    const types = column.type ?? (defaults.type as ColumnSpec['type']);
    const seen = new Set<string>();
    for (const name of typeof types === 'string' ? [types] : (types ?? []))
      applyType(result, name, seen);
    merge(result, column);
    const user = state.get(column.id);
    if (user) merge(result, user as Record<string, unknown>);
    return Object.freeze(result) as ColumnSpec;
  };

  const all = (): ColumnSpec[] =>
    order.flatMap((id) => {
      const column = columns.find((item) => item.id === id);
      if (!column) return [];
      let effective = cache.get(id);
      if (!effective) cache.set(id, (effective = resolve(column)));
      return [effective];
    });

  const emit = (reason: ColumnChange['reason'], changed: readonly string[]) =>
    options.onColumnsChange?.({ reason, changed });

  return {
    getColumns: all,
    getEffectiveColumnDef: (id) => all().find((column) => column.id === id),
    setColumns(next, { preserveState = true } = {}) {
      const ids = next.map((column) => column.id);
      columns = [...next];
      if (preserveState) {
        const kept = order.filter((id) => ids.includes(id));
        ids.forEach((id, index) => {
          if (!kept.includes(id)) kept.splice(index, 0, id);
        });
        order = kept;
      } else {
        state.clear();
        order = ids;
      }
      cache = new Map();
      emit('set', ids);
    },
    updateColumn(id, patch) {
      const index = columns.findIndex((column) => column.id === id);
      const current = columns[index];
      if (!current) {
        warn(`updateColumn: no column "${id}".`);
        return;
      }
      columns[index] = { ...current, ...patch, id };
      cache.delete(id);
      emit('update', [id]);
    },
    setDefaultColumn(next) {
      defaults = next;
      cache = new Map();
      emit('default', [...order]);
    },
    setState(id, entry) {
      state.set(id, { ...state.get(id), ...entry });
      cache.delete(id);
    },
    getState: () => Object.fromEntries(state),
    moveColumn(id, toIndex) {
      if (!order.includes(id)) return;
      order = order.filter((item) => item !== id);
      order.splice(Math.max(0, toIndex), 0, id);
      emit('set', [id]);
    },
  };
}
