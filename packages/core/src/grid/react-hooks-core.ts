export interface GridStore<S> {
  get(): S;
  set(next: S): void;
  subscribe(listener: () => void): () => void;
  readonly subscriberCount: number;
}

export function gridCreateStore<S>(initial: S): GridStore<S> {
  let state = initial;
  const listeners = new Set<() => void>();
  return {
    get: () => state,
    set(next) {
      if (Object.is(next, state)) return;
      state = next;
      for (const l of [...listeners]) l();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    get subscriberCount() {
      return listeners.size;
    },
  };
}

/** useGridState semantics: notify only when the selected slice changes by reference equality. */
export function gridSubscribeSlice<S, R>(
  store: GridStore<S>,
  selector: (s: S) => R,
  onChange: (slice: R) => void,
): () => void {
  let last = selector(store.get());
  return store.subscribe(() => {
    const next = selector(store.get());
    if (!Object.is(next, last)) {
      last = next;
      onChange(next);
    }
  });
}

/** useGridEvent: one subscription per hook instance across re-renders; the handler is swapped, not resubscribed. */
export class GridEventHook {
  subscriptions = 0;
  private handler: (payload: unknown) => void = () => undefined;
  private off: (() => void) | undefined;

  constructor(
    private readonly bus: {
      on(name: string, fn: (p: unknown) => void): () => void;
    },
    private readonly name: string,
  ) {}

  render(handler: (payload: unknown) => void): void {
    this.handler = handler;
    if (!this.off) {
      this.off = this.bus.on(this.name, (p) => this.handler(p));
      this.subscriptions += 1;
    }
  }

  unmount(): void {
    this.off?.();
    this.off = undefined;
  }
}

/** Hooks outside the provider throw a descriptive error. */
export function gridRequireProvider<T>(
  ctx: T | undefined,
  hookName: string,
): T {
  if (ctx === undefined)
    throw new Error(
      `${hookName} must be used inside <WarGridProvider>. Wrap your component tree in <WarGridProvider>.`,
    );
  return ctx;
}
