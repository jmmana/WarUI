import type { GridApi } from './create-grid.js';
import type { GridPlugin } from './plugin.js';

export type PluginStatus = 'active' | 'failed' | 'disposed';
export type PluginErrorPolicy = 'log' | 'disable' | 'throw';

export interface PluginHost<TRow extends object> {
  /** Registers once. A second registration with the same id is a no-op that logs a warning. */
  registerPlugin(plugin: GridPlugin<TRow>): Promise<boolean>;
  getPluginStatus(id: string): PluginStatus | undefined;
  retryPlugin(id: string): Promise<boolean>;
  disposePlugin(id: string): Promise<void>;
  onPluginError(listener: (info: { readonly pluginId: string; readonly error: unknown; readonly status: PluginStatus }) => void): () => void;
}

/**
 * Plugin lifecycle on top of the grid's plugin engine. A failing setup never stops the grid. Policy:
 * 'log' keeps the plugin marked failed, 'disable' also unregisters it, 'throw' rethrows only when `development` is true.
 */
export function createPluginHost<TRow extends object>(grid: GridApi<TRow>, options: { readonly pluginErrorPolicy?: PluginErrorPolicy; readonly development?: boolean; readonly warn?: (message: string) => void } = {}): PluginHost<TRow> {
  const policy = options.pluginErrorPolicy ?? 'log';
  const status = new Map<string, PluginStatus>();
  const plugins = new Map<string, GridPlugin<TRow>>();
  const listeners = new Set<(i: { pluginId: string; error: unknown; status: PluginStatus }) => void>();
  const warn = options.warn ?? (() => {});
  const wrapHooks = (plugin: GridPlugin<TRow>): GridPlugin<TRow> => ({
    ...plugin,
    setup: plugin.setup && (async (ctx) => {
      try {
        await plugin.setup?.(ctx);
        status.set(plugin.id, 'active');
      } catch (error) {
        status.set(plugin.id, 'failed');
        for (const l of listeners) l({ pluginId: plugin.id, error, status: 'failed' });
        if (policy === 'throw' && options.development) throw error;
        if (policy === 'disable') queueMicrotask(() => { void grid.unregisterPlugin(plugin.id).catch(() => {}); });
      }
    }),
  });
  const register = async (plugin: GridPlugin<TRow>): Promise<boolean> => {
    if (plugins.has(plugin.id) && status.get(plugin.id) !== 'disposed') { warn(`plugin "${plugin.id}" is already registered`); return false; }
    plugins.set(plugin.id, plugin);
    status.set(plugin.id, 'active');
    await grid.registerPlugin(wrapHooks(plugin));
    return status.get(plugin.id) === 'active';
  };
  return {
    registerPlugin: register,
    getPluginStatus: (id) => status.get(id),
    async retryPlugin(id) {
      const plugin = plugins.get(id);
      if (!plugin || status.get(id) !== 'failed') return false;
      await grid.unregisterPlugin(id).catch(() => {});
      status.set(id, 'disposed');
      return register(plugin);
    },
    async disposePlugin(id) {
      await grid.unregisterPlugin(id).catch(() => {});
      status.set(id, 'disposed');
    },
    onPluginError(l) { listeners.add(l); return () => listeners.delete(l); },
  };
}
