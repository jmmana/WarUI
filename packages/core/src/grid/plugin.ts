import type { GridApi } from './create-grid.js';
import type { CapabilityProvider, GridCapability } from './capabilities.js';
import type { GridEventMap, GridListener, ListenerOptions } from './events.js';
import type { GridState, SubscribeOptions, Unsubscribe } from './state.js';

export interface PluginKeybinding {
  readonly key: string;
  readonly description: string;
}

/** Static description of a plugin. */
export interface PluginManifest {
  readonly id: string;
  readonly version: string;
  /** IDs of plugins that must be registered first. */
  readonly dependsOn?: readonly string[];
  /** Capabilities the plugin declares it provides. */
  readonly provides?: readonly GridCapability[];
  /** Shortcuts of plugins that add UI. Conflicts are rejected. */
  readonly keybindings?: readonly PluginKeybinding[];
}

/** The only grid surface a plugin can reach. Everything it registers is released on unregistration. */
export interface PluginContext<TRow extends object = object> {
  readonly pluginId: string;
  /** Aborted when the plugin is unregistered or the grid is disposed. */
  readonly signal: AbortSignal;
  getState(): GridState<TRow>;
  hasCapability(capability: GridCapability): boolean;
  on<K extends keyof GridEventMap>(
    event: K,
    listener: GridListener<K>,
    options?: ListenerOptions,
  ): Unsubscribe;
  subscribe<T>(
    selector: (snapshot: GridState<TRow>) => T,
    listener: (current: T, previous: T) => void,
    options?: SubscribeOptions<T>,
  ): Unsubscribe;
  provideCapability(provider: CapabilityProvider): Unsubscribe;
  onCleanup(release: () => void): Unsubscribe;
}

export interface GridPlugin<
  TRow extends object = object,
> extends PluginManifest {
  setup?(context: PluginContext<TRow>): void | PromiseLike<void>;
  teardown?(context: PluginContext<TRow>): void | PromiseLike<void>;
}

export interface PluginInfo {
  readonly id: string;
  readonly version: string;
  readonly dependsOn: readonly string[];
  readonly provides: readonly GridCapability[];
}

export class PluginError extends Error {
  override name = 'PluginError';
}

export class PluginCycleError extends PluginError {
  override name = 'PluginCycleError';

  constructor(readonly path: readonly string[]) {
    super(`Plugin dependency cycle: ${path.join(' -> ')}`);
  }
}

export class PluginDependencyError extends PluginError {
  override name = 'PluginDependencyError';
}

export class PluginConflictError extends PluginError {
  override name = 'PluginConflictError';
}

/** @internal */
export function validatePlugin(plugin: unknown): void {
  const fail = (message: string): never => {
    throw new PluginError(`Invalid plugin: ${message}`);
  };
  if (typeof plugin !== 'object' || plugin === null)
    return fail('expected an object');
  const p = plugin as Record<string, unknown>;
  if (typeof p.id !== 'string' || !p.id.trim())
    return fail('id must be a non-empty string');
  if (typeof p.version !== 'string' || !p.version.trim())
    return fail(`"${p.id}" needs a non-empty version string`);
  if (
    p.dependsOn !== undefined &&
    (!Array.isArray(p.dependsOn) ||
      (p.dependsOn as unknown[]).some((d) => typeof d !== 'string'))
  )
    return fail(`"${p.id}".dependsOn must be an array of strings`);
  if (p.provides !== undefined && !Array.isArray(p.provides))
    return fail(`"${p.id}".provides must be an array`);
  if (p.keybindings !== undefined) {
    if (!Array.isArray(p.keybindings))
      return fail(`"${p.id}".keybindings must be an array`);
    for (const kb of p.keybindings as unknown[]) {
      const k = kb as Partial<PluginKeybinding> | null;
      if (
        typeof k?.key !== 'string' ||
        !k.key.trim() ||
        typeof k.description !== 'string'
      )
        return fail(`"${p.id}".keybindings need a key and a description`);
    }
  }
  for (const hook of ['setup', 'teardown']) {
    if (p[hook] !== undefined && typeof p[hook] !== 'function')
      return fail(`"${p.id}".${hook} must be a function`);
  }
}

/** Validates and freezes a plugin definition. */
export function definePlugin<TRow extends object = object>(
  plugin: GridPlugin<TRow>,
): GridPlugin<TRow> {
  validatePlugin(plugin);
  return Object.freeze({ ...plugin });
}

const normalizeKey = (key: string) => key.replace(/\s+/g, '').toLowerCase();

/** @internal */
export function createPluginEngine<TRow extends object>(
  getApi: () => GridApi<TRow>,
  hooks: {
    registered: (info: { id: string; version: string }) => void;
    unregistered: (info: { id: string }) => void;
    report: (error: unknown) => void;
  },
) {
  interface Entry {
    readonly plugin: GridPlugin<TRow>;
    readonly context: PluginContext<TRow>;
    readonly controller: AbortController;
    readonly cleanups: (() => void)[];
  }
  const entries = new Map<string, Entry>();

  function plan(plugins: readonly GridPlugin<TRow>[]): GridPlugin<TRow>[] {
    const batch = new Map<string, GridPlugin<TRow>>();
    for (const plugin of plugins) {
      validatePlugin(plugin);
      const existing = entries.get(plugin.id)?.plugin ?? batch.get(plugin.id);
      if (existing)
        throw new PluginConflictError(
          existing.version === plugin.version
            ? `Plugin "${plugin.id}" is already registered.`
            : `Plugin "${plugin.id}" is registered as version ${existing.version}; cannot register version ${plugin.version}.`,
        );
      batch.set(plugin.id, plugin);
    }
    const keys = new Map<string, string>();
    for (const { plugin } of entries.values())
      for (const kb of plugin.keybindings ?? [])
        keys.set(normalizeKey(kb.key), plugin.id);
    for (const plugin of batch.values())
      for (const kb of plugin.keybindings ?? []) {
        const key = normalizeKey(kb.key);
        const owner = keys.get(key);
        if (owner !== undefined)
          throw new PluginConflictError(
            `Shortcut "${kb.key}" of plugin "${plugin.id}" conflicts with plugin "${owner}".`,
          );
        keys.set(key, plugin.id);
      }
    for (const plugin of batch.values()) {
      const missing = (plugin.dependsOn ?? []).filter(
        (dep) => !batch.has(dep) && !entries.has(dep),
      );
      if (missing.length)
        throw new PluginDependencyError(
          `Plugin "${plugin.id}" requires missing plugin(s): ${missing.join(', ')}.`,
        );
    }
    const order: GridPlugin<TRow>[] = [];
    const state = new Map<string, 1 | 2>();
    const visit = (id: string, path: readonly string[]): void => {
      const mark = state.get(id);
      if (mark === 2) return;
      if (mark === 1)
        throw new PluginCycleError([...path.slice(path.indexOf(id)), id]);
      state.set(id, 1);
      const plugin = batch.get(id);
      if (!plugin) return;
      for (const dep of plugin.dependsOn ?? [])
        if (batch.has(dep)) visit(dep, [...path, id]);
      state.set(id, 2);
      order.push(plugin);
    };
    for (const id of batch.keys()) visit(id, []);
    return order;
  }

  function create(plugin: GridPlugin<TRow>): Entry {
    const controller = new AbortController();
    const cleanups: (() => void)[] = [];
    const track = (release: () => void): (() => void) => {
      cleanups.push(release);
      return release;
    };
    const context: PluginContext<TRow> = Object.freeze({
      pluginId: plugin.id,
      signal: controller.signal,
      getState: () => getApi().getState(),
      hasCapability: (capability: GridCapability) =>
        getApi().hasCapability(capability),
      on: <K extends keyof GridEventMap>(
        event: K,
        listener: GridListener<K>,
        options?: ListenerOptions,
      ) => track(getApi().on(event, listener, options)),
      subscribe: <T>(
        selector: (snapshot: GridState<TRow>) => T,
        listener: (current: T, previous: T) => void,
        options?: SubscribeOptions<T>,
      ) => track(getApi().subscribe(selector, listener, options)),
      provideCapability: (provider: CapabilityProvider) =>
        track(getApi().provideCapability(provider)),
      onCleanup: (release: () => void) => {
        track(release);
        return () => {
          const at = cleanups.indexOf(release);
          if (at >= 0) cleanups.splice(at, 1);
        };
      },
    });
    const entry: Entry = { plugin, context, controller, cleanups };
    entries.set(plugin.id, entry);
    return entry;
  }

  function release(entry: Entry): void {
    entry.controller.abort();
    for (const cleanup of entry.cleanups.splice(0).reverse()) {
      try {
        cleanup();
      } catch (error) {
        hooks.report(error);
      }
    }
  }

  async function start(entry: Entry): Promise<void> {
    const { plugin } = entry;
    try {
      await plugin.setup?.(entry.context);
    } catch (error) {
      if (entries.get(plugin.id) === entry) entries.delete(plugin.id);
      release(entry);
      throw error;
    }
    if (entries.get(plugin.id) === entry)
      hooks.registered({ id: plugin.id, version: plugin.version });
  }

  async function teardown(entry: Entry): Promise<void> {
    try {
      await entry.plugin.teardown?.(entry.context);
    } catch (error) {
      hooks.report(error);
    } finally {
      release(entry);
    }
  }

  return {
    add(plugin: GridPlugin<TRow>): Promise<void> {
      const [ordered] = plan([plugin]);
      return start(create(ordered ?? plugin));
    },
    addAll(plugins: readonly GridPlugin<TRow>[]): void {
      for (const plugin of plan(plugins))
        start(create(plugin)).catch(hooks.report);
    },
    async remove(id: string): Promise<void> {
      const entry = entries.get(id);
      if (!entry) throw new PluginError(`Plugin "${id}" is not registered.`);
      const dependents = [...entries.values()]
        .filter((other) => other.plugin.dependsOn?.includes(id))
        .map((other) => other.plugin.id);
      if (dependents.length)
        throw new PluginDependencyError(
          `Cannot unregister "${id}": required by ${dependents.join(', ')}.`,
        );
      entries.delete(id);
      await teardown(entry);
      hooks.unregistered({ id });
    },
    list(): readonly PluginInfo[] {
      return [...entries.values()].map(({ plugin }) =>
        Object.freeze({
          id: plugin.id,
          version: plugin.version,
          dependsOn: Object.freeze([...(plugin.dependsOn ?? [])]),
          provides: Object.freeze([...(plugin.provides ?? [])]),
        }),
      );
    },
    disposeAll(): void {
      const all = [...entries.values()].reverse();
      entries.clear();
      for (const entry of all) void teardown(entry);
    },
  };
}
