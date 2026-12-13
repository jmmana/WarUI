export type WarGridStoreChange<T> =
  | { readonly type: 'add'; readonly id: string; readonly record: T }
  | {
      readonly type: 'update';
      readonly id: string;
      readonly record: T;
      readonly patch: Partial<T>;
    }
  | { readonly type: 'remove'; readonly id: string };

export interface WarGridSharedStore<T extends object> {
  all(): readonly T[];
  get(id: string): T | undefined;
  add(record: T): void;
  update(id: string, patch: Partial<T>): void;
  remove(id: string): void;
  /** Subscribes to every change; returns an unsubscribe function. */
  onStoreChange(listener: (c: WarGridStoreChange<T>) => void): () => void;
  /** A view with its own filter and sort that stays live with the store. */
  createView(options?: WarGridStoreViewOptions<T>): WarGridStoreView<T>;
}

export interface WarGridStoreViewOptions<T> {
  filter?: (r: T) => boolean;
  sort?: (a: T, b: T) => number;
}

export interface WarGridStoreView<T> {
  rows(): readonly T[];
  setFilter(f: ((r: T) => boolean) | undefined): void;
  select(id: string, on?: boolean): void;
  selected(): readonly string[];
  onChange(listener: () => void): () => void;
  dispose(): void;
}

export function createStore<T extends object>(
  data: readonly T[],
  idOf: (r: T) => string,
): WarGridSharedStore<T> {
  const map = new Map<string, T>(data.map((r) => [idOf(r), r]));
  const listeners = new Set<(c: WarGridStoreChange<T>) => void>();
  const emit = (c: WarGridStoreChange<T>) => {
    for (const l of [...listeners]) l(c);
  };
  const store: WarGridSharedStore<T> = {
    all: () => [...map.values()],
    get: (id) => map.get(id),
    add(record) {
      const id = idOf(record);
      if (map.has(id)) throw new Error(`Record ${id} already exists`);
      map.set(id, record);
      emit({ type: 'add', id, record });
    },
    update(id, patch) {
      const cur = map.get(id);
      if (!cur) return;
      const record = { ...cur, ...patch };
      map.set(id, record);
      emit({ type: 'update', id, record, patch });
    },
    remove(id) {
      if (map.delete(id)) emit({ type: 'remove', id });
    },
    onStoreChange(l) {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    createView(options = {}) {
      let filter = options.filter;
      const sel = new Set<string>();
      const subs = new Set<() => void>();
      const notify = () => subs.forEach((s) => s());
      const off = store.onStoreChange((c) => {
        if (c.type === 'remove') sel.delete(c.id);
        notify();
      });
      return {
        rows() {
          const r = store.all().filter((x) => (filter ? filter(x) : true));
          return options.sort ? r.sort(options.sort) : r;
        },
        setFilter(f) {
          filter = f;
          notify();
        },
        select(id, on = true) {
          if (on) sel.add(id);
          else sel.delete(id);
          notify();
        },
        selected: () => [...sel],
        onChange(l) {
          subs.add(l);
          return () => subs.delete(l);
        },
        dispose() {
          off();
          subs.clear();
        },
      };
    },
  };
  return store;
}
