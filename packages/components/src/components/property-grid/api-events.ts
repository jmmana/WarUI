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

type Lists = Map<Type, Listener[]>;

/** The part of a payload that is not common to all events. */
export type Detail<T extends Type> = Partial<
  Omit<WarPropertyGridEventMap[T], 'type' | 'grid' | 'timestamp'>
>;

function closeListener(lists: Lists, type: Type, handler: unknown): void {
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
function createListener(
  lists: Lists,
  type: Type,
  handler: Handler<Type>,
  { signal, priority = 0, once = false }: WarPropertyListenerOptions,
): () => void {
  const stop = () => closeListener(lists, type, handler);
  if (signal?.aborted) return stop;
  stop();
  signal?.addEventListener('abort', stop);
  const release = () => signal?.removeEventListener('abort', stop);
  const added = { handler, priority, once, release };
  lists.set(
    type,
    [...(lists.get(type) ?? []), added].sort((a, b) => b.priority - a.priority),
  );
  return stop;
}

/** With the getters of the detail, so that handlers read what is current. */
function createPayload(grid: WarPropertyGrid, type: Type, detail: object) {
  let isPrevented = false;
  const event = {
    type,
    path: '',
    source: 'user',
    timestamp: Date.now(),
    grid,
    preventDefault: () => void (isPrevented = true),
  };
  Object.defineProperties(event, Object.getOwnPropertyDescriptors(detail));
  Object.defineProperty(event, 'defaultPrevented', { get: () => isPrevented });
  return event as unknown;
}

function emitTo(lists: Lists, type: Type, payload: never): void {
  for (const one of lists.get(type) ?? []) {
    // Removed while this event was on its way.
    if (!lists.get(type)?.includes(one)) continue;
    if (one.once) closeListener(lists, type, one.handler);
    try {
      one.handler(payload);
    } catch (error) {
      console.error(`war-property-grid: a "${type}" listener threw.`, error);
    }
  }
}

/** The listeners of one grid. */
export function createEmitter(grid: WarPropertyGrid) {
  const lists: Lists = new Map();
  const on = <T extends Type>(
    type: T,
    handler: Handler<T>,
    options: WarPropertyListenerOptions = {},
  ) => createListener(lists, type, handler as Handler<Type>, options);
  return {
    on,
    off: <T extends Type>(type: T, handler: Handler<T>): void =>
      closeListener(lists, type, handler),
    once: <T extends Type>(
      type: T,
      handler: Handler<T>,
      options?: WarPropertyListenerOptions,
    ) => on(type, handler, { ...options, once: true }),
    /** Runs the listeners and gives back the event, to ask what they did. */
    emit<T extends Type>(
      type: T,
      detail: Detail<T>,
    ): WarPropertyGridEventMap[T] {
      const payload = createPayload(grid, type, detail);
      emitTo(lists, type, payload as never);
      return payload as WarPropertyGridEventMap[T];
    },
    has: (type: Type) => Boolean(lists.get(type)?.length),
    clear: (): void => {
      for (const list of lists.values()) list.forEach((one) => one.release());
      lists.clear();
    },
  };
}
