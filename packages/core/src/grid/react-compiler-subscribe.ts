type Listener = () => void;

/** External store with selector subscriptions: re-renders only when the selected slice changes (compiler-safe, no mutation). */
export function createGridSliceStore<S extends Record<string, unknown>>(
  initial: S,
) {
  let state = initial;
  const subs = new Set<Listener>();
  return {
    getSnapshot: (): S => state,
    setState(patch: Partial<S>): void {
      state = { ...state, ...patch };
      subs.forEach((l) => l());
    },
    subscribe(l: Listener): () => void {
      subs.add(l);
      return () => subs.delete(l);
    },
    get listenerCount(): number {
      return subs.size;
    },
  };
}

/** GridSubscribe: calls `render` only when the selector output changes (shallow identity). */
export function gridSubscribe<S extends Record<string, unknown>, T>(
  store: ReturnType<typeof createGridSliceStore<S>>,
  selector: (s: S) => T,
  render: (v: T) => void,
): { unsubscribe(): void; renders(): number } {
  let last = selector(store.getSnapshot());
  let renders = 1;
  render(last);
  let active = true;
  const off = store.subscribe(() => {
    if (!active) return;
    const next = selector(store.getSnapshot());
    if (!Object.is(next, last)) {
      last = next;
      renders++;
      render(next);
    }
  });
  return {
    unsubscribe(): void {
      active = false;
      off();
    },
    renders: () => renders,
  };
}
