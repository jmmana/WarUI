/** Lazy part of `war-bar-chart`: runs plugins and isolates their errors. */
import type {
  WarBarChartPlugin,
  WarBarChartPluginContext,
} from './bar-chart-registry.js';

export interface WarBarChartPluginHealth {
  id: string;
  failures: number;
  disabled: boolean;
  reason?: string;
}

/** Priority order, dependencies first. A cycle keeps registration order. */
export function orderPlugins(
  plugins: WarBarChartPlugin[],
): WarBarChartPlugin[] {
  const sorted = [...plugins].sort(
    (a, b) => (a.priority ?? 0) - (b.priority ?? 0),
  );
  const done: WarBarChartPlugin[] = [];
  const open = new Set<string>();
  let cycle = false;
  const visit = (plugin: WarBarChartPlugin) => {
    if (done.includes(plugin)) return;
    if (open.has(plugin.id)) {
      cycle = true;
      return;
    }
    open.add(plugin.id);
    for (const id of plugin.dependencies ?? []) {
      const needed = sorted.find((p) => p.id === id);
      if (needed) visit(needed);
    }
    open.delete(plugin.id);
    done.push(plugin);
  };
  sorted.forEach(visit);
  if (cycle) console.warn('war-bar-chart: plugin dependency cycle');
  return cycle ? plugins : done;
}

interface PluginPolicy {
  throw?: boolean;
  maxFailures?: number;
  onError: (id: string, error: string) => void;
}

export class PluginRunner {
  private installed = new Map<string, WarBarChartPlugin>();
  private health = new Map<string, WarBarChartPluginHealth>();
  private nodes: SVGElement[] = [];

  getHealth(): WarBarChartPluginHealth[] {
    return [...this.health.values()].map((h) => ({ ...h }));
  }

  run(
    plugins: WarBarChartPlugin[],
    context: (plugin: WarBarChartPlugin) => WarBarChartPluginContext,
    layer: Element | null,
    policy: PluginPolicy,
  ): void {
    for (const node of this.nodes.splice(0)) node.remove();
    for (const [id, plugin] of this.installed)
      if (!plugins.some((p) => p.id === id)) {
        plugin.destroy?.(context(plugin));
        this.installed.delete(id);
      }
    for (const plugin of orderPlugins(plugins))
      this.handleOnePlugin(plugin, plugins, context, layer, policy);
  }

  /** Runs one plugin, isolating its errors and counting its failures. */
  private handleOnePlugin(
    plugin: WarBarChartPlugin,
    plugins: WarBarChartPlugin[],
    context: (plugin: WarBarChartPlugin) => WarBarChartPluginContext,
    layer: Element | null,
    policy: PluginPolicy,
  ): void {
    const state = this.health.get(plugin.id) ?? {
      id: plugin.id,
      failures: 0,
      disabled: false,
    };
    this.health.set(plugin.id, state);
    const missing = plugin.dependencies?.find(
      (id) => !plugins.some((p) => p.id === id),
    );
    if (missing) {
      state.disabled = true;
      state.reason = `needs plugin "${missing}"`;
      return;
    }
    if (state.disabled && !state.reason?.startsWith('needs')) return;
    state.disabled = false;
    try {
      const own = context(plugin);
      if (!this.installed.has(plugin.id)) {
        plugin.install?.(own);
        this.installed.set(plugin.id, plugin);
      }
      if (plugin.beforeDraw?.(own) === false) return;
      for (const node of plugin.draw?.(own) ?? []) {
        layer?.append(node);
        this.nodes.push(node);
      }
      plugin.afterDraw?.(own);
    } catch (error) {
      if (policy.throw) throw error;
      state.failures += 1;
      state.reason = String(error);
      state.disabled = state.failures >= (policy.maxFailures ?? 3);
      policy.onError(plugin.id, String(error));
    }
  }
}
