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

interface CoreState {
  element: WarTreeGrid | undefined;
  destroyed: boolean;
  current: WarTreeGridCoreOptions;
  listeners: [string, EventListener][];
}

const hosts = new WeakMap<Element, WarTreeGridCoreHandle>();

/** Creates the element, wires the listeners and appends it to the host. */
function mountCoreGrid(
  host: Element,
  handle: WarTreeGridCoreHandle,
  state: CoreState,
): WarTreeGridCoreHandle {
  if (state.destroyed) {
    devWarn('war-tree-grid', 'mount() after destroy() is ignored', true);
    return handle;
  }
  if (state.element) return handle;
  const el = document.createElement('war-tree-grid');
  Object.assign(el, state.current);
  for (const [name, fn] of state.listeners) el.addEventListener(name, fn);
  host.append(el);
  state.element = el;
  hosts.set(host, handle);
  return handle;
}

/** Removes the element and its listeners, and frees the host. */
function destroyCoreGrid(
  host: Element,
  handle: WarTreeGridCoreHandle,
  state: CoreState,
): void {
  if (state.destroyed) return;
  state.destroyed = true;
  if (state.element) {
    for (const [name, fn] of state.listeners)
      state.element.removeEventListener(name, fn);
    state.element.remove();
  }
  state.listeners.length = 0;
  state.element = undefined;
  if (hosts.get(host) === handle) hosts.delete(host);
}

/** Merges new options and applies them to the live element. */
function updateCoreOptions(
  state: CoreState,
  next: WarTreeGridCoreOptions,
): void {
  if (state.destroyed) {
    devWarn('war-tree-grid', 'setOptions() after destroy() is ignored', true);
    return;
  }
  state.current = { ...state.current, ...next };
  if (state.element) Object.assign(state.element, next);
}

/** Subscribes to a grid event and returns its unsubscribe function. */
function subscribeCoreEvent(
  state: CoreState,
  name: string,
  listener: (detail: unknown, event: CustomEvent) => void,
): () => void {
  const type = name.startsWith('war-') ? name : `war-${name}`;
  const fn: EventListener = (e) =>
    listener((e as CustomEvent).detail, e as CustomEvent);
  state.listeners.push([type, fn]);
  state.element?.addEventListener(type, fn);
  return () => {
    const i = state.listeners.findIndex((l) => l[1] === fn);
    if (i >= 0) state.listeners.splice(i, 1);
    state.element?.removeEventListener(type, fn);
  };
}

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
  const state: CoreState = {
    element: undefined,
    destroyed: false,
    current: { ...options },
    listeners: [],
  };
  const handle: WarTreeGridCoreHandle = {
    get element() {
      return state.element;
    },
    get mounted() {
      return !!state.element;
    },
    get destroyed() {
      return state.destroyed;
    },
    mount: () => mountCoreGrid(host, handle, state),
    destroy: () => destroyCoreGrid(host, handle, state),
    setOptions: (next) => updateCoreOptions(state, next),
    getApi: () => state.element?.api,
    on: (name, listener) => subscribeCoreEvent(state, name, listener),
  };
  if (settings.mount !== false) handle.mount();
  return handle;
}
