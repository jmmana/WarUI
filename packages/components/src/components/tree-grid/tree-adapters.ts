/**
 * Adapter kit (A14): the framework-neutral parts every framework wrapper
 * of war-tree-grid shares. Nothing here imports a UI framework; the wrappers
 * pass in the few framework hooks they need (a zone, a toRaw function).
 */
import {
  createTreeGrid,
  type WarTreeGridCoreHandle,
  type WarTreeGridCoreOptions,
} from './tree-core-factory.js';
import type { TreeApi } from './tree-api.js';

// ----------------------------------------------------------------- A14-F03

/**
 * Owns one core instance per component lifetime. Detach destroys the grid in
 * a microtask, so a StrictMode style unmount followed by an immediate remount
 * keeps the same instance instead of creating a second one.
 */
export class TreeAdapterScope {
  private handle: WarTreeGridCoreHandle | undefined;
  private host: Element | undefined;
  private token = 0;
  /** How many core instances this scope created in total. */
  created = 0;
  destroyed = 0;

  constructor(private options: WarTreeGridCoreOptions = {}) {}

  get instance(): WarTreeGridCoreHandle | undefined {
    return this.handle;
  }
  /** The typed API; null before attach, as a React ref would be. */
  get api(): TreeApi | null {
    return this.handle?.getApi() ?? null;
  }

  attach(host: Element): WarTreeGridCoreHandle {
    this.token++;
    if (this.handle && this.host === host && !this.handle.destroyed)
      return this.handle;
    this.host = host;
    this.created++;
    this.handle = createTreeGrid(host, this.options);
    return this.handle;
  }

  detach(): void {
    const token = ++this.token;
    queueMicrotask(() => {
      if (token !== this.token || !this.handle) return;
      this.handle.destroy();
      this.destroyed++;
      this.handle = undefined;
      this.host = undefined;
    });
  }

  update(options: WarTreeGridCoreOptions): void {
    this.options = { ...this.options, ...options };
    this.handle?.setOptions(options);
  }
}

/**
 * Returns a props object whose functions have stable identities: inline arrow
 * callbacks change on every render, but the grid keeps calling the latest one
 * and never sees a changed property.
 */
export function treeStableCallbacks<T extends Record<string, unknown>>(): {
  wrap(props: T): T;
  /** Number of times a wrapper function was first created. */
  readonly stableCount: number;
} {
  const latest = new Map<string, (...args: unknown[]) => unknown>();
  const stable = new Map<string, (...args: unknown[]) => unknown>();
  return {
    wrap(props: T): T {
      const out: Record<string, unknown> = {};
      for (const [key, value] of Object.entries(props)) {
        if (typeof value !== 'function') {
          out[key] = value;
          continue;
        }
        latest.set(key, value as (...args: unknown[]) => unknown);
        if (!stable.has(key))
          stable.set(key, (...args) => latest.get(key)?.(...args));
        out[key] = stable.get(key);
      }
      return out as T;
    },
    get stableCount() {
      return stable.size;
    },
  };
}

// ----------------------------------------------------------------- A14-F04

/** The two members of an Angular NgZone the bridge needs. */
export interface TreeZoneLike {
  runOutsideAngular<T>(fn: () => T): T;
  run<T>(fn: () => T): T;
}

/**
 * Listens to grid events outside the Angular zone, so scrolling and hovering
 * never trigger change detection, and re-enters the zone only for the events
 * the host actually subscribed to. Without a zone (zoneless apps) it calls the
 * handlers directly.
 */
export function treeZoneBridge(
  element: EventTarget,
  handlers: Readonly<Record<string, (detail: unknown) => void>>,
  zone?: TreeZoneLike,
): () => void {
  const offs: (() => void)[] = [];
  const attach = () => {
    for (const [name, handler] of Object.entries(handlers)) {
      const type = name.startsWith('war-') ? name : `war-${name}`;
      const fn: EventListener = (e) => {
        const detail = (e as CustomEvent).detail as unknown;
        if (zone) zone.run(() => handler(detail));
        else handler(detail);
      };
      element.addEventListener(type, fn);
      offs.push(() => element.removeEventListener(type, fn));
    }
  };
  if (zone) zone.runOutsideAngular(attach);
  else attach();
  return () => {
    for (const off of offs.splice(0)) off();
  };
}

// ----------------------------------------------------------------- A14-F05

/**
 * Unwraps framework proxies before data reaches the core. `toRaw` is the
 * framework's own function (Vue's toRaw); arrays and plain objects are walked
 * so nested reactive children are unwrapped too.
 */
export function treeUnwrapData<T>(
  value: T,
  toRaw: (v: unknown) => unknown,
  seen = new WeakMap<object, unknown>(),
): T {
  const raw = toRaw(value);
  if (raw === null || typeof raw !== 'object') return raw as T;
  const cached = seen.get(raw);
  if (cached) return cached as T;
  if (Array.isArray(raw)) {
    const out: unknown[] = [];
    seen.set(raw, out);
    for (const item of raw) out.push(treeUnwrapData(item, toRaw, seen));
    return out as T;
  }
  const out: Record<string, unknown> = {};
  seen.set(raw, out);
  for (const [k, v] of Object.entries(raw))
    out[k] = treeUnwrapData(v, toRaw, seen);
  return out as T;
}

export interface TreeKeysModel {
  /** Reads the current keys of the parent (the v-model value). */
  get(): readonly string[];
  /** Writes keys back to the parent (update:modelValue). */
  set(keys: string[]): void;
}

/**
 * Two-way binding of expandedKeys / selectedKeys with a parent value, the way
 * v-model:expandedKeys and Svelte bindables work. The grid runs controlled:
 * a grid change is offered to the parent, and the parent value is what shows.
 */
export function treeBindKeys(
  grid: {
    expandedKeys?: readonly string[];
    selectedKeys?: readonly string[];
    onExpandedChange?: (detail: { nextKeys: string[] }) => void;
    onSelectionChange?: (detail: { nextKeys: string[] }) => void;
  },
  models: { expandedKeys?: TreeKeysModel; selectedKeys?: TreeKeysModel },
): { sync(): void; dispose(): void } {
  const sync = () => {
    if (models.expandedKeys) grid.expandedKeys = [...models.expandedKeys.get()];
    if (models.selectedKeys) grid.selectedKeys = [...models.selectedKeys.get()];
  };
  if (models.expandedKeys) {
    const m = models.expandedKeys;
    grid.onExpandedChange = (d) => {
      m.set(d.nextKeys);
    };
  }
  if (models.selectedKeys) {
    const m = models.selectedKeys;
    grid.onSelectionChange = (d) => {
      m.set(d.nextKeys);
    };
  }
  sync();
  return {
    sync,
    dispose() {
      grid.onExpandedChange = undefined;
      grid.onSelectionChange = undefined;
    },
  };
}

// ----------------------------------------------------------------- A14-F06

export interface TreeActionResult<O> {
  update(options: O): void;
  destroy(): void;
}

/**
 * The Svelte action `use:warTreeGrid={options}`: mounts the grid into the
 * node, applies changed options with setOptions (no remount) and destroys the
 * grid when the node is removed. The component form uses the same function.
 */
export function warTreeGrid(
  node: Element,
  options: WarTreeGridCoreOptions,
): TreeActionResult<WarTreeGridCoreOptions> {
  const handle = createTreeGrid(node, options);
  return {
    update(next) {
      handle.setOptions(next);
    },
    destroy() {
      handle.destroy();
    },
  };
}
