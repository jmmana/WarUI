/**
 * Framework-agnostic content binding (DOCK-A01-F07, issue #288).
 *
 * Framework-free and DOM-free. A pane stores only a string `contentKey` and
 * optional JSON `params`; the app supplies factories that turn them into
 * rendered content in any framework or in vanilla DOM. The layout JSON never
 * contains rendered output or functions.
 *
 * Resolver contract:
 * - a factory receives a context (pane id, key, title, params, host) and
 *   returns an optional instance `{ update?, unmount? }`, or a promise of it;
 * - content must provide its own accessible name or reference the pane title
 *   (`context.title`) through `aria-labelledby`. While a pane is `loading`,
 *   the app should announce "Loading <title>" politely;
 * - `context.host` should be a stable container. With `remountOnMove: false`
 *   (default) the app moves the host itself and the instance stays alive.
 *
 * Event ordering for one mount: `paneStatus('loading')` (async factories
 * only), `paneStatus('mounted')`, `paneMount`. For one unmount: `paneUnmount`,
 * then `instance.unmount()`, and only then should the app remove the DOM.
 */
import { DockLayoutError, type DockPane } from './document-area.js';

export type ContentParams = Record<string, unknown>;
export type ContentStatus = 'loading' | 'mounted' | 'missing' | 'error';

export interface ContentContext<THost = unknown> {
  readonly paneId: string;
  readonly contentKey: string;
  readonly title: string;
  readonly params: Readonly<ContentParams>;
  readonly host: THost;
  /** True once the pane was unmounted or remounted; async work should stop. */
  isCancelled(): boolean;
}

export interface ContentInstance {
  /** Optional. Without it, a params change remounts the pane. */
  update?(params: Readonly<ContentParams>): void;
  unmount?(): void;
}

export type ContentFactory<THost = unknown> = (
  context: ContentContext<THost>,
) => ContentInstance | void | Promise<ContentInstance | void>;

export type ContentResolver<THost = unknown> = (
  contentKey: string,
) => ContentFactory<THost> | undefined;

export interface ContentBinderOptions<THost = unknown> {
  /** Fallback used when a key was not registered with registerContent. */
  contentResolver?: ContentResolver<THost>;
  /** Remount content when its pane moves to another host. Default: false. */
  remountOnMove?: boolean;
}

export interface ContentMountEvent<THost = unknown> {
  paneId: string;
  contentKey: string;
  host: THost;
}

export interface ContentStatusEvent {
  paneId: string;
  contentKey: string;
  status: ContentStatus;
  error?: unknown;
}

export interface ContentBinderEventMap<THost = unknown> {
  paneMount: ContentMountEvent<THost>;
  paneUnmount: ContentMountEvent<THost>;
  paneStatus: ContentStatusEvent;
}

export interface ContentBinder<THost = unknown> {
  registerContent(contentKey: string, factory: ContentFactory<THost>): void;
  /** Unmounts live content of that key; its panes become 'missing'. */
  unregisterContent(contentKey: string): void;
  /** Mounts the content of a pane into `host`. Throws on invalid panes. */
  mountPane(pane: DockPane, host: THost): void;
  /** Updates params: calls the update hook, or remounts without one. */
  updateParams(paneId: string, params: ContentParams): void;
  /** Tells the binder that the pane now lives in another host. */
  moveContent(paneId: string, host: THost): void;
  unmountPane(paneId: string): void;
  getStatus(paneId: string): ContentStatus | undefined;
  on<K extends keyof ContentBinderEventMap<THost>>(
    type: K,
    listener: (event: ContentBinderEventMap<THost>[K]) => void,
  ): () => void;
  /** Unmounts every pane and removes registrations and listeners. */
  dispose(): void;
}

/**
 * Returns the path of the first value that is not plain JSON (undefined,
 * functions, symbols, bigint, NaN/Infinity, class instances, cycles), or
 * undefined when the value is serializable.
 */
export function findNonSerializable(
  value: unknown,
  path = '$',
  stack: object[] = [],
): string | undefined {
  if (value === null) return undefined;
  switch (typeof value) {
    case 'string':
    case 'boolean':
      return undefined;
    case 'number':
      return Number.isFinite(value) ? undefined : path;
    case 'object':
      break;
    default:
      return path;
  }
  const obj = value as object;
  if (stack.includes(obj)) return path;
  const isArray = Array.isArray(obj);
  if (!isArray) {
    const proto = Object.getPrototypeOf(obj) as unknown;
    if (proto !== Object.prototype && proto !== null) return path;
  }
  stack.push(obj);
  const entries: [string, unknown][] = isArray
    ? (obj as unknown[]).map((v, i): [string, unknown] => [String(i), v])
    : Object.entries(obj);
  for (const [key, child] of entries) {
    const found = findNonSerializable(
      child,
      isArray ? `${path}[${key}]` : `${path}.${key}`,
      stack,
    );
    if (found !== undefined) return found;
  }
  stack.pop();
  return undefined;
}

/** Throws DockLayoutError unless `params` is a plain, serializable object. */
export function assertSerializableParams(
  params: unknown,
): asserts params is ContentParams {
  if (typeof params !== 'object' || params === null || Array.isArray(params)) {
    throw new DockLayoutError('Pane "params" must be a plain object.');
  }
  const path = findNonSerializable(params, 'params');
  if (path !== undefined) {
    throw new DockLayoutError(`Pane params are not serializable at "${path}".`);
  }
}

interface Entry<THost> {
  paneId: string;
  contentKey: string;
  title: string;
  params: ContentParams;
  host: THost;
  status: ContentStatus | undefined;
  instance: ContentInstance | undefined;
  token: number;
}

function isThenable(
  value: unknown,
): value is PromiseLike<ContentInstance | void> {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as { then?: unknown }).then === 'function'
  );
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export function createContentBinder<THost = unknown>(
  options: ContentBinderOptions<THost> = {},
): ContentBinder<THost> {
  const remountOnMove = options.remountOnMove ?? false;
  const registry = new Map<string, ContentFactory<THost>>();
  const entries = new Map<string, Entry<THost>>();
  const listeners = new Map<
    keyof ContentBinderEventMap<THost>,
    Set<(e: unknown) => void>
  >();

  const emit = <K extends keyof ContentBinderEventMap<THost>>(
    type: K,
    event: ContentBinderEventMap<THost>[K],
  ): void => {
    for (const listener of [...(listeners.get(type) ?? [])]) listener(event);
  };

  const lookup = (key: string): ContentFactory<THost> | undefined =>
    registry.get(key) ?? options.contentResolver?.(key);

  const resolves = (key: string): boolean => {
    try {
      return lookup(key) !== undefined;
    } catch {
      return false;
    }
  };

  const setStatus = (
    entry: Entry<THost>,
    status: ContentStatus,
    error?: unknown,
  ): void => {
    if (entry.status === status && status !== 'error') return;
    entry.status = status;
    emit('paneStatus', {
      paneId: entry.paneId,
      contentKey: entry.contentKey,
      status,
      error,
    });
  };

  const discard = (instance: ContentInstance): void => {
    try {
      instance.unmount?.();
    } catch {
      /* a discarded instance must not affect other panes */
    }
  };

  const settle = (
    entry: Entry<THost>,
    isCurrent: () => boolean,
    result: ContentInstance | void,
  ): void => {
    const instance: ContentInstance = (result as ContentInstance | undefined) ?? {};
    if (!isCurrent()) {
      discard(instance);
      return;
    }
    entry.instance = instance;
    setStatus(entry, 'mounted');
    emit('paneMount', {
      paneId: entry.paneId,
      contentKey: entry.contentKey,
      host: entry.host,
    });
  };

  const start = (entry: Entry<THost>): void => {
    entry.token += 1;
    const token = entry.token;
    const isCurrent = (): boolean =>
      entries.get(entry.paneId) === entry && entry.token === token;
    let result: ReturnType<ContentFactory<THost>>;
    try {
      const factory = lookup(entry.contentKey);
      if (!factory) {
        setStatus(entry, 'missing');
        return;
      }
      result = factory({
        paneId: entry.paneId,
        contentKey: entry.contentKey,
        title: entry.title,
        params: entry.params,
        host: entry.host,
        isCancelled: () => !isCurrent(),
      });
    } catch (error) {
      setStatus(entry, 'error', error);
      return;
    }
    if (isThenable(result)) {
      setStatus(entry, 'loading');
      result.then(
        (instance) => settle(entry, isCurrent, instance),
        (error: unknown) => {
          if (isCurrent()) setStatus(entry, 'error', error);
        },
      );
    } else {
      settle(entry, isCurrent, result);
    }
  };

  const stop = (entry: Entry<THost>): void => {
    entry.token += 1;
    const instance = entry.instance;
    if (!instance) return;
    entry.instance = undefined;
    try {
      emit('paneUnmount', {
        paneId: entry.paneId,
        contentKey: entry.contentKey,
        host: entry.host,
      });
    } finally {
      discard(instance);
    }
  };

  const require = (paneId: string): Entry<THost> => {
    const entry = entries.get(paneId);
    if (!entry) throw new DockLayoutError(`No mounted pane with id "${paneId}".`);
    return entry;
  };

  return {
    registerContent(contentKey, factory) {
      if (typeof contentKey !== 'string' || contentKey === '') {
        throw new DockLayoutError('A content key must be a non-empty string.');
      }
      registry.set(contentKey, factory);
      for (const entry of [...entries.values()]) {
        if (entry.contentKey === contentKey && entry.status === 'missing') {
          stop(entry);
          start(entry);
        }
      }
    },

    unregisterContent(contentKey) {
      registry.delete(contentKey);
      if (resolves(contentKey)) return;
      for (const entry of [...entries.values()]) {
        if (entry.contentKey !== contentKey) continue;
        stop(entry);
        setStatus(entry, 'missing');
      }
    },

    mountPane(pane, host) {
      const key = pane.contentKey;
      if (typeof key !== 'string' || key === '') {
        throw new DockLayoutError(`Pane "${pane.id}" needs a string "contentKey".`);
      }
      const params: unknown = pane.params ?? {};
      assertSerializableParams(params);
      if (entries.has(pane.id)) {
        throw new DockLayoutError(`Pane "${pane.id}" is already mounted.`);
      }
      const entry: Entry<THost> = {
        paneId: pane.id,
        contentKey: key,
        title: typeof pane.title === 'string' ? pane.title : pane.id,
        params: clone(params),
        host,
        status: undefined,
        instance: undefined,
        token: 0,
      };
      entries.set(pane.id, entry);
      start(entry);
    },

    updateParams(paneId, params) {
      const entry = require(paneId);
      assertSerializableParams(params);
      if (JSON.stringify(entry.params) === JSON.stringify(params)) return;
      const next = clone(params);
      entry.params = next;
      const instance = entry.instance;
      if (instance?.update) {
        try {
          instance.update(next);
          if (entry.status === 'error') setStatus(entry, 'mounted');
        } catch (error) {
          setStatus(entry, 'error', error);
        }
        return;
      }
      stop(entry);
      start(entry);
    },

    moveContent(paneId, host) {
      const entry = require(paneId);
      if (remountOnMove) {
        stop(entry);
        entry.host = host;
        start(entry);
      } else {
        entry.host = host;
      }
    },

    unmountPane(paneId) {
      const entry = entries.get(paneId);
      if (!entry) return;
      stop(entry);
      entries.delete(paneId);
    },

    getStatus: (paneId) => entries.get(paneId)?.status,

    on(type, listener) {
      const set = listeners.get(type) ?? new Set<(e: unknown) => void>();
      listeners.set(type, set);
      const fn = listener as (e: unknown) => void;
      set.add(fn);
      return () => {
        set.delete(fn);
      };
    },

    dispose() {
      for (const entry of [...entries.values()]) stop(entry);
      entries.clear();
      registry.clear();
      listeners.clear();
    },
  };
}