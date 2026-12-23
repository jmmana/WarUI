import type { Installed, PluginStateSlice, PluginError, Plugin, TreePluginProps } from './tree-plugins-types.js';
import type { ContextMenuItem } from './tree-menu.js';
import type { ToolbarItem } from './features/toolbar.js';
import type { StatusPanel } from './features/status.js';
import type { WarTreeGrid } from './war-tree-grid.js';
import { devWarn } from '../../base/dev-warn.js';

/** Registry of installed plugins: contributions, errors, lookups and slices. */
export abstract class TreePluginsRegistry {
  protected readonly installed = new Map<string, Installed>();

  readonly menuItems: ContextMenuItem[] = [];

  readonly columnMenuItems: ContextMenuItem[] = [];

  readonly toolbarItems: ToolbarItem[] = [];

  readonly statusPanels: StatusPanel[] = [];

  readonly slices = new Map<string, PluginStateSlice>();

  readonly errors: PluginError[] = [];

  protected fromProp: readonly Plugin[] | undefined;


  constructor(protected readonly grid: WarTreeGrid) {}


  protected get g(): TreePluginProps {
    return this.grid;
  }


  protected report(
    plugin: string,
    phase: PluginError['phase'],
    error: unknown,
  ): void {
    const e: PluginError = { plugin, phase, error };
    this.errors.push(e);
    devWarn(
      'war-tree-grid',
      `plugin "${plugin}" ${phase}: ${String((error as Error)?.message ?? error)}`,
      true,
    );
    (
      this.grid as unknown as {
        emit(n: string, d: unknown, o: { cancelable: boolean }): boolean;
      }
    ).emit('plugin-error', e, { cancelable: false });
    this.g.onPluginError?.(e);
  }

  has(name: string): boolean {
    return this.installed.get(name)?.status === 'installed';
  }

  get(
    name: string,
  ):
    | { name: string; version: string; status: string; contributions: string[] }
    | undefined {
    const r = this.installed.get(name);
    return r
      ? {
          name,
          version: r.plugin.version,
          status: r.status,
          contributions: [...r.contributions],
        }
      : undefined;
  }

  list(): string[] {
    return [...this.installed.keys()];
  }


  // ---------------------------------------------------------- state slices

  sliceState(): Record<string, unknown> | undefined {
    if (!this.slices.size) return undefined;
    const out: Record<string, unknown> = {};
    for (const [name, s] of this.slices) out[`plugin:${name}`] = s.get();
    return out;
  }

  applySlices(state: Record<string, unknown> | undefined): void {
    if (!state) return;
    for (const [name, s] of this.slices) {
      const key = `plugin:${name}`;
      if (key in state) s.set(state[key]);
    }
  }
}
