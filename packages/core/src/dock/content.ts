/** Framework-agnostic content binding (DOCK-A01-F07, #288). */
export type ContentFactory<T = unknown> = (
  params: Record<string, unknown>,
) => T;

export interface ContentEvents {
  paneMount: { paneId: string; contentKey: string };
  paneUnmount: { paneId: string; contentKey: string };
}

export interface ContentRegistry<T = unknown> {
  registerContent(key: string, factory: ContentFactory<T>): void;
  unregisterContent(key: string): boolean;
  hasContent(key: string): boolean;
  mount(paneId: string, key: string, params?: Record<string, unknown>): T;
  unmount(paneId: string): void;
  on<K extends keyof ContentEvents>(
    type: K,
    fn: (event: ContentEvents[K]) => void,
  ): () => void;
}

export function createContentRegistry<T = unknown>(
  resolver?: (key: string) => ContentFactory<T> | undefined,
): ContentRegistry<T> {
  const factories = new Map<string, ContentFactory<T>>();
  const mounted = new Map<string, string>();
  const listeners = {
    paneMount: new Set<(e: ContentEvents['paneMount']) => void>(),
    paneUnmount: new Set<(e: ContentEvents['paneUnmount']) => void>(),
  };
  return {
    registerContent: (key, factory) => void factories.set(key, factory),
    unregisterContent: (key) => factories.delete(key),
    hasContent: (key) => factories.has(key) || !!resolver?.(key),
    mount(paneId, key, params = {}) {
      const factory = factories.get(key) ?? resolver?.(key);
      if (!factory) throw new Error(`No content registered for "${key}"`);
      const value = factory(params);
      mounted.set(paneId, key);
      listeners.paneMount.forEach((fn) => fn({ paneId, contentKey: key }));
      return value;
    },
    unmount(paneId) {
      const key = mounted.get(paneId);
      if (key === undefined) return;
      mounted.delete(paneId);
      listeners.paneUnmount.forEach((fn) => fn({ paneId, contentKey: key }));
    },
    on(type, fn) {
      const set = listeners[type] as Set<typeof fn>;
      set.add(fn);
      return () => void set.delete(fn);
    },
  };
}
