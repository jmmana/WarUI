/** Pure event and resource helpers for the WarCalendar lifecycle (CALE-A01-F16, F18). */

type Handler<D> = (detail: D) => unknown;

export interface EmitResult {
  /** Number of handlers that were invoked. */
  readonly handled: number;
  /** True when a handler returned `false`. */
  readonly cancelled: boolean;
}

/**
 * Ordered, error-isolated event dispatch. A throwing handler is reported to
 * `onError` and the remaining handlers still run; `off()` during dispatch
 * takes effect immediately; nothing is delivered after `close()`.
 */
export class Emitter<M extends object> {
  private readonly sets = new Map<keyof M, Set<Handler<never>>>();
  private closed = false;

  constructor(private readonly onError: (error: unknown, type: keyof M) => void) {}

  on<K extends keyof M>(type: K, handler: Handler<M[K]>): () => void {
    if (this.closed) return () => {};
    let set = this.sets.get(type);
    if (!set) {
      set = new Set();
      this.sets.set(type, set);
    }
    set.add(handler);
    return () => this.off(type, handler);
  }

  off<K extends keyof M>(type: K, handler: Handler<M[K]>): void {
    this.sets.get(type)?.delete(handler);
  }

  once<K extends keyof M>(type: K, handler: Handler<M[K]>): () => void {
    const off = this.on(type, (detail) => {
      off();
      return handler(detail);
    });
    return off;
  }

  emit<K extends keyof M>(type: K, detail: M[K]): EmitResult {
    const set = this.sets.get(type);
    if (this.closed || !set) return { handled: 0, cancelled: false };
    let handled = 0;
    let cancelled = false;
    for (const handler of [...set]) {
      if (!set.has(handler)) continue;
      handled += 1;
      try {
        if ((handler as Handler<M[K]>)(detail) === false) cancelled = true;
      } catch (error) {
        this.onError(error, type);
      }
    }
    return { handled, cancelled };
  }

  listenerCount(): number {
    let count = 0;
    for (const set of this.sets.values()) count += set.size;
    return count;
  }

  close(): void {
    this.closed = true;
    this.sets.clear();
  }
}

export type ResourceKind = 'listener' | 'observer' | 'timer';

/** Tracks everything an instance acquires so `destroy()` can release it all. */
export class Disposer {
  private readonly items = new Map<symbol, { kind: ResourceKind; run: () => void }>();

  add(kind: ResourceKind, run: () => void): { dispose(): void; release(): void } {
    const id = Symbol(kind);
    this.items.set(id, { kind, run });
    return {
      dispose: () => {
        if (this.items.delete(id)) run();
      },
      /** Forgets the resource without running it (it finished by itself). */
      release: () => {
        this.items.delete(id);
      },
    };
  }

  count(kind: ResourceKind): number {
    let count = 0;
    for (const item of this.items.values()) if (item.kind === kind) count += 1;
    return count;
  }

  disposeAll(): void {
    const all = [...this.items.values()];
    this.items.clear();
    for (const item of all) item.run();
  }
}

/** Unique instance ids: a per-page counter keeps them unique even for equal prefixes. */
let counter = 0;

export function nextInstanceId(prefix: string): string {
  const safe = prefix.replace(/[^A-Za-z0-9_-]/g, '-') || 'war-cal';
  counter += 1;
  return `${safe}-${counter}`;
}

/** Seeds the counter so server and client (or two mounts) generate identical ids. */
export function resetInstanceIds(seed = 0): void {
  counter = seed;
}
