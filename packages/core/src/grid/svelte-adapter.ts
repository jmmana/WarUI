export interface GridSvelteStore<T> {
  subscribe(fn: (v: T) => void): () => void;
  set(v: T): void;
}

/** Minimal Svelte-style writable store. */
export function gridWritable<T>(initial: T): GridSvelteStore<T> {
  let v = initial;
  const subs = new Set<(x: T) => void>();
  return {
    subscribe(fn) {
      subs.add(fn);
      fn(v);
      return () => subs.delete(fn);
    },
    set(next) {
      v = next;
      subs.forEach((f) => f(v));
    },
  };
}

/** Svelte grid adapter: reactive rows update once, SSR does not touch the DOM, editors are released on recycle. */
export function createSvelteGrid<R>(
  rows: GridSvelteStore<R[]>,
  env: { hasDom: boolean },
) {
  let applied: R[] = [];
  let applies = 0;
  let mounted = 0;
  const editors = new Map<number, { destroy(): void }>();
  let unsub: (() => void) | undefined;
  return {
    mount(): void {
      if (!env.hasDom) return;
      if (mounted) return;
      mounted++;
      unsub = rows.subscribe((r) => {
        applied = r;
        applies++;
      });
    },
    destroy(): void {
      unsub?.();
      unsub = undefined;
      mounted = 0;
      editors.forEach((e) => e.destroy());
      editors.clear();
    },
    openEditor(rowIndex: number, ed: { destroy(): void }): void {
      editors.set(rowIndex, ed);
    },
    recycle(rowIndex: number): void {
      editors.get(rowIndex)?.destroy();
      editors.delete(rowIndex);
    },
    get applies() {
      return applies;
    },
    get rows() {
      return applied;
    },
    get mounted() {
      return mounted;
    },
    get editorCount() {
      return editors.size;
    },
  };
}
