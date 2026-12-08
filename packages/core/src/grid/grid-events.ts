import type { GridApi } from './create-grid.js';
import type { GridEventMap } from './events.js';

/** Every payload delivered through the envelope carries the source grid and a timestamp. */
export type Enveloped<T> = T & { readonly gridId: string; readonly timestamp: number };

export interface EnvelopeEvents {
  on<K extends keyof GridEventMap>(event: K, listener: (payload: Enveloped<GridEventMap[K]>) => void): () => void;
  once<K extends keyof GridEventMap>(event: K, listener: (payload: Enveloped<GridEventMap[K]>) => void): () => void;
  off<K extends keyof GridEventMap>(event: K, listener: (payload: Enveloped<GridEventMap[K]>) => void): void;
}

/** Typed on, off and once over the grid's events, adding gridId and timestamp to each payload. */
export function createEnvelopeEvents<TRow extends object>(grid: GridApi<TRow>, gridId: string, now: () => number = Date.now): EnvelopeEvents {
  const wrapped = new Map<unknown, Map<string, (p: never) => void>>();
  const wrap = <K extends keyof GridEventMap>(event: K, listener: (p: Enveloped<GridEventMap[K]>) => void) => {
    const byEvent = wrapped.get(listener) ?? new Map<string, (p: never) => void>();
    wrapped.set(listener, byEvent);
    const fn = (payload: GridEventMap[K]) => listener({ ...(payload as object), gridId, timestamp: now() } as Enveloped<GridEventMap[K]>);
    byEvent.set(event, fn);
    return fn;
  };
  return {
    on(event, listener) {
      const fn = wrap(event, listener);
      grid.on(event, fn);
      return () => grid.off(event, fn);
    },
    once(event, listener) {
      const fn = wrap(event, listener);
      grid.once(event, fn);
      return () => grid.off(event, fn);
    },
    off(event, listener) {
      const fn = wrapped.get(listener)?.get(event);
      if (fn) grid.off(event, fn as never);
    },
  };
}

export type BeforeEventName = 'beforeSortChange' | 'beforeFilterChange' | 'beforeCellEdit' | 'beforeRowDrop';
/** Every cancelable event and its after-event counterpart. */
export const beforeEventPairs: Readonly<Record<BeforeEventName, string>> = {
  beforeSortChange: 'sortChanged',
  beforeFilterChange: 'filterChanged',
  beforeCellEdit: 'cellValueChanged',
  beforeRowDrop: 'rowDropped',
};

export interface BeforeEvent<T> {
  readonly name: BeforeEventName;
  /** Current payload. A handler may replace it, for example to coerce a sort direction. */
  payload: T;
  readonly defaultPrevented: boolean;
  preventDefault(): void;
}
export type BeforeHandler<T> = (event: BeforeEvent<T>) => boolean | void | Promise<boolean | void>;

export interface BeforeEvents {
  before<T>(name: BeforeEventName, handler: BeforeHandler<T>): () => void;
  /** Runs the handlers in order. Resolves allowed:false on preventDefault or an async veto resolving to false. A handler that never resolves counts as allowed after `timeoutMs`. */
  run<T>(name: BeforeEventName, payload: T): Promise<{ readonly allowed: boolean; readonly payload: T; readonly timedOut: boolean }>;
}

export function createBeforeEvents(options: { readonly timeoutMs?: number } = {}): BeforeEvents {
  const timeoutMs = options.timeoutMs ?? 1000;
  const handlers = new Map<BeforeEventName, BeforeHandler<never>[]>();
  return {
    before(name, handler) {
      const list = handlers.get(name) ?? [];
      list.push(handler);
      handlers.set(name, list);
      return () => handlers.set(name, (handlers.get(name) ?? []).filter((h) => h !== (handler as BeforeHandler<never>)));
    },
    async run(name, payload) {
      let prevented = false;
      let timedOut = false;
      const event: BeforeEvent<typeof payload> = { name, payload, get defaultPrevented() { return prevented; }, preventDefault() { prevented = true; } };
      for (const handler of handlers.get(name) ?? []) {
        let timer: ReturnType<typeof setTimeout> | undefined;
        const result = await Promise.race([
          Promise.resolve((handler as BeforeHandler<typeof payload>)(event)),
          new Promise<'timeout'>((resolve) => { timer = setTimeout(() => resolve('timeout'), timeoutMs); }),
        ]);
        clearTimeout(timer);
        if (result === 'timeout') timedOut = true;
        else if (result === false) prevented = true;
        if (prevented) break;
      }
      return { allowed: !prevented, payload: event.payload, timedOut };
    },
  };
}

/** Runs the before-event, then applies the (possibly coerced) sort. Returns whether it was applied. */
export async function guardedSetSort<TRow extends object>(grid: GridApi<TRow>, events: BeforeEvents, sort: Parameters<GridApi<TRow>['setSort']>[0]): Promise<boolean> {
  const result = await events.run('beforeSortChange', sort);
  if (!result.allowed) return false;
  grid.setSort(result.payload);
  return true;
}
