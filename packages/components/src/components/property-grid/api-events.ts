/** `on`, `off` and `once`: listeners by priority, each one isolated (F25). */
import type {
  WarPropertyGridEventMap,
  WarPropertyListenerOptions,
} from './api-event-types.js';
import type { WarPropertyGrid } from './war-property-grid.js';

type Type = keyof WarPropertyGridEventMap;
type Handler<T extends Type> = (event: WarPropertyGridEventMap[T]) => unknown;

interface Listener {
  readonly handler: Handler<Type>;
  readonly priority: number;
  readonly once: boolean;
  /** Stops watching the signal. */
  readonly release: () => void;
}

/** The part of a payload that is not common to all events. */
export type Detail<T extends Type> = Partial<
  Omit<WarPropertyGridEventMap[T], 'type' | 'grid' | 'timestamp'>
>;

export function createEmitter(grid: WarPropertyGrid) {
  const lists = new Map<Type, Listener[]>();

  function off<T extends Type>(type: T, handler: Handler<T>): void {
    const list = lists.get(type) ?? [];
    const found = list.find((one) => one.handler === handler);
    if (!found) return;
    found.release();
    lists.set(
      type,
      list.filter((one) => one !== found),
    );
  }

  /** Returns how to unsubscribe; the same handler is kept once. */
  function on<T extends Type>(
    type: T,
    handler: Handler<T>,
    { signal, priority = 0, once = false }: WarPropertyListenerOptions = {},
  ): () => void {
    const stop = () => off(type, handler);
    if (signal?.aborted) return stop;
    stop();
    signal?.addEventListener('abort', stop);
    const release = () => signal?.removeEventListener('abort', stop);
    const added = {
      handler: handler as Handler<Type>,
      priority,
      once,
      release,
    };
    lists.set(
      type,
      [...(lists.get(type) ?? []), added].sort(
        (a, b) => b.priority - a.priority,
      ),
    );
    return stop;
  }

  /** Runs the listeners and gives back the event, to ask what they did. */
  function emit<T extends Type>(
    type: T,
    detail: Detail<T>,
  ): WarPropertyGridEventMap[T] {
    let prevented = false;
    const event = {
      type,
      path: '',
      source: 'user',
      timestamp: Date.now(),
      grid,
      preventDefault: () => void (prevented = true),
    };
    // With the getters of the detail, so that handlers read what is current.
    Object.defineProperties(event, Object.getOwnPropertyDescriptors(detail));
    Object.defineProperty(event, 'defaultPrevented', { get: () => prevented });
    const payload = event as unknown as WarPropertyGridEventMap[T];
    for (const one of lists.get(type) ?? []) {
      // Removed while this event was on its way.
      if (!lists.get(type)?.includes(one)) continue;
      if (one.once) off(type, one.handler as Handler<T>);
      try {
        one.handler(payload);
      } catch (error) {
        console.error(`war-property-grid: a "${type}" listener threw.`, error);
      }
    }
    return payload;
  }

  return {
    on,
    off,
    emit,
    once: <T extends Type>(
      type: T,
      handler: Handler<T>,
      options?: WarPropertyListenerOptions,
    ) => on(type, handler, { ...options, once: true }),
    has: (type: Type) => Boolean(lists.get(type)?.length),
    clear: (): void => {
      for (const list of lists.values()) list.forEach((one) => one.release());
      lists.clear();
    },
  };
}
