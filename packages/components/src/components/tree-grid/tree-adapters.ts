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
