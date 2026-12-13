export type GridSolidListener = () => void;

/** Fine-grained slices: updating one slice does not notify subscribers of another; roots dispose on unmount. */
export function createSolidGrid<S extends Record<string, unknown>>(initial: S) {
  const state = { ...initial };
  const subs = new Map<keyof S, Set<GridSolidListener>>();
  let roots = 0;
  return {
    useGridSlice<K extends keyof S>(key: K, fn: (v: S[K]) => void): () => void {
      const set = subs.get(key) ?? new Set<GridSolidListener>();
      subs.set(key, set);
      const l = () => fn(state[key]);
      set.add(l);
      roots++;
      return () => {
        if (set.delete(l)) roots--;
      };
    },
    set<K extends keyof S>(key: K, value: S[K]): void {
      state[key] = value;
      subs.get(key)?.forEach((l) => l());
    },
    get<K extends keyof S>(key: K): S[K] {
      return state[key];
    },
    dispose(): void {
      subs.forEach((s) => s.clear());
      roots = 0;
    },
    get roots(): number {
      return roots;
    },
  };
}
