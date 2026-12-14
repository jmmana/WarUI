/**
 * Framework-agnostic instantiation (A14-F01): `createTreeGrid` mounts the
 * grid into any element with plain data and options. Every adapter is a thin
 * layer over the same element, so nothing here imports a UI framework.
 */
import { devWarn } from '../../base/dev-warn.js';
import './war-tree-grid.js';
import type { WarTreeGrid } from './war-tree-grid.js';

export type WarTreeGridCoreOptions = Partial<
  Omit<WarTreeGrid, keyof HTMLElement | 'api'>
> &
  Record<string, unknown>;

export interface WarTreeGridCoreHandle {
  /** The live element; undefined until mounted and after destroy. */
  readonly element: WarTreeGrid | undefined;
  readonly mounted: boolean;
  readonly destroyed: boolean;
  mount(): WarTreeGridCoreHandle;
  destroy(): void;
  setOptions(options: WarTreeGridCoreOptions): void;
  getApi(): WarTreeGrid['api'] | undefined;
  /** Subscribes to a grid event by its short name ('ready', 'row-toggle'). */
  on(
    name: string,
    listener: (detail: unknown, event: CustomEvent) => void,
  ): () => void;
}

const hosts = new WeakMap<Element, WarTreeGridCoreHandle>();

/**
 * Creates a grid in `host`. The handle returns synchronously and the 'ready'
 * event follows the first render. A second grid on the same host replaces the
 * first one, which is destroyed.
 */
export function createTreeGrid(
  host: Element,
  options: WarTreeGridCoreOptions = {},
  settings: { mount?: boolean } = {},
): WarTreeGridCoreHandle {
  hosts.get(host)?.destroy();
  let element: WarTreeGrid | undefined;
  let destroyed = false;
  let current: WarTreeGridCoreOptions = { ...options };
  const listeners: [string, EventListener][] = [];

  const handle: WarTreeGridCoreHandle = {
    get element() {
      return element;
    },
    get mounted() {
      return !!element;
    },
    get destroyed() {
      return destroyed;
    },
    mount() {
      if (destroyed) {
        devWarn('war-tree-grid', 'mount() after destroy() is ignored', true);
        return handle;
      }
      if (element) return handle;
      const el = document.createElement('war-tree-grid');
      Object.assign(el, current);
      for (const [name, fn] of listeners) el.addEventListener(name, fn);
      host.append(el);
      element = el;
      hosts.set(host, handle);
      return handle;
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      if (element) {
        for (const [name, fn] of listeners)
          element.removeEventListener(name, fn);
        element.remove();
      }
      listeners.length = 0;
      element = undefined;
      if (hosts.get(host) === handle) hosts.delete(host);
    },
    setOptions(next) {
      if (destroyed) {
        devWarn(
          'war-tree-grid',
          'setOptions() after destroy() is ignored',
          true,
        );
        return;
      }
      current = { ...current, ...next };
      if (element) Object.assign(element, next);
    },
    getApi() {
      return element?.api;
    },
    on(name, listener) {
      const type = name.startsWith('war-') ? name : `war-${name}`;
      const fn: EventListener = (e) =>
        listener((e as CustomEvent).detail, e as CustomEvent);
      listeners.push([type, fn]);
      element?.addEventListener(type, fn);
      return () => {
        const i = listeners.findIndex((l) => l[1] === fn);
        if (i >= 0) listeners.splice(i, 1);
        element?.removeEventListener(type, fn);
      };
    },
  };
  if (settings.mount !== false) handle.mount();
  return handle;
}
