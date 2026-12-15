/**
 * Plugin system of war-tree-grid (A13-F19). A plugin has a name, a version,
 * dependencies and install/ready/destroy hooks, and contributes commands,
 * menu items, toolbar items, status panels, state slices and API methods
 * through its context. Everything it registers is removed again on uninstall.
 */
import { type PropertyDeclarations, type PropertyValues } from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import type { Command } from './tree-commands.js';
import type { ContextMenuItem } from './tree-menu.js';
import type { StatusPanel } from './features/status.js';
import type { ToolbarItem } from './features/toolbar.js';
import type { WarTreeGrid } from './war-tree-grid.js';
import type { TreeGridEvent } from './tree-api.js';

/** Extend through module augmentation: `interface TreeApiExtensions { myMethod(): void }`. */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface TreeApiExtensions {}

export interface PluginStateSlice<T = unknown> {
  get(): T;
  set(value: T): void;
}

export interface PluginContext {
  api: WarTreeGrid['api'];
  registerCommand(command: Command): void;
  registerMenuItem(item: ContextMenuItem): void;
  registerColumnMenuItem(item: ContextMenuItem): void;
  registerToolbarItem(item: ToolbarItem): void;
  registerStatusPanel(panel: StatusPanel): void;
  registerStateSlice<T>(name: string, slice: PluginStateSlice<T>): void;
  extendApi(name: string, value: unknown): void;
  on(name: string, listener: (event: TreeGridEvent) => void): void;
}

export interface Plugin {
  name: string;
  version: string;
  /** Names, optionally with a version range: 'other', 'other@^1.2.0'. */
  dependsOn?: readonly string[];
  install(context: PluginContext): void | Promise<void>;
  ready?(context: PluginContext): void;
  destroy?(context: PluginContext): void;
}

export const definePlugin = <T extends Plugin>(plugin: T): T => plugin;

export interface PluginError {
  plugin: string;
  phase: 'install' | 'ready' | 'destroy' | 'dependency' | 'duplicate' | 'cycle';
  error: unknown;
}

export interface TreePluginProps {
  plugins?: readonly Plugin[];
  onPluginError?: (error: PluginError) => void;
}

interface Installed {
  plugin: Plugin;
  disposers: (() => void)[];
  status: 'installed' | 'disabled';
  contributions: string[];
  ctx: PluginContext;
}

const parse = (v: string): number[] =>
  v
    .replace(/^[^\d]*/, '')
    .split('.')
    .map((n) => parseInt(n, 10) || 0);
const cmp = (a: number[], b: number[]): number => {
  for (let i = 0; i < 3; i++) {
    const d = (a[i] ?? 0) - (b[i] ?? 0);
    if (d) return d;
  }
  return 0;
};
export function treeSatisfies(version: string, range: string): boolean {
  if (!range) return true;
  const v = parse(version);
  const r = parse(range);
  if (range.startsWith('^')) return v[0] === r[0] && cmp(v, r) >= 0;
  if (range.startsWith('~'))
    return v[0] === r[0] && v[1] === r[1] && cmp(v, r) >= 0;
  if (range.startsWith('>=')) return cmp(v, r) >= 0;
  return cmp(v, r) === 0;
}

export class TreePlugins {
  static properties: PropertyDeclarations = {
    plugins: { attribute: false },
    onPluginError: { attribute: false },
  };

  private readonly installed = new Map<string, Installed>();
  readonly menuItems: ContextMenuItem[] = [];
  readonly columnMenuItems: ContextMenuItem[] = [];
  readonly toolbarItems: ToolbarItem[] = [];
  readonly statusPanels: StatusPanel[] = [];
  readonly slices = new Map<string, PluginStateSlice>();
  readonly errors: PluginError[] = [];
  private fromProp: readonly Plugin[] | undefined;

  constructor(private readonly grid: WarTreeGrid) {}

  private get g(): TreePluginProps {
    return this.grid;
  }

  sync(changed: PropertyValues): void {
    if (!changed.has('plugins') || this.g.plugins === this.fromProp) return;
    const next = this.g.plugins ?? [];
    for (const p of this.fromProp ?? [])
      if (!next.includes(p)) this.uninstall(p.name);
    const add = next.filter((p) => !this.fromProp?.includes(p));
    this.fromProp = next;
    this.installAll(add);
  }
  dispose(): void {
    for (const name of [...this.installed.keys()].reverse())
      this.uninstall(name);
  }

  private report(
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

  /** Installs plugins in dependency order; cycles and missing dependencies are reported. */
  installAll(list: readonly Plugin[]): void {
    const pending = new Map<string, Plugin>();
    for (const p of list) {
      if (this.installed.has(p.name) || pending.has(p.name)) {
        this.report(
          p.name,
          'duplicate',
          new Error('a plugin with this name is already installed'),
        );
        continue;
      }
      pending.set(p.name, p);
    }
    const order: Plugin[] = [];
    const state = new Map<string, 'visiting' | 'done'>();
    const visit = (p: Plugin, path: string[]): boolean => {
      const s = state.get(p.name);
      if (s === 'done') return true;
      if (s === 'visiting') {
        this.report(
          p.name,
          'cycle',
          new Error(`dependency cycle: ${[...path, p.name].join(' -> ')}`),
        );
        return false;
      }
      state.set(p.name, 'visiting');
      for (const dep of p.dependsOn ?? []) {
        const [name, range = ''] = dep.split('@');
        const have = pending.get(name!) ?? this.installed.get(name!)?.plugin;
        if (!have) {
          this.report(
            p.name,
            'dependency',
            new Error(`missing dependency "${name}"`),
          );
          return false;
        }
        if (!treeSatisfies(have.version, range)) {
          this.report(
            p.name,
            'dependency',
            new Error(
              `dependency "${name}" ${have.version} does not satisfy ${range}`,
            ),
          );
          return false;
        }
        if (
          pending.has(name!) &&
          !visit(pending.get(name!)!, [...path, p.name])
        )
          return false;
      }
      state.set(p.name, 'done');
      order.push(p);
      return true;
    };
    for (const p of pending.values()) visit(p, []);
    const failed = new Set(pending.keys());
    for (const p of order) failed.delete(p.name);
    for (const p of order) {
      const broken = (p.dependsOn ?? []).some((d) =>
        failed.has(d.split('@')[0]!),
      );
      if (broken) {
        this.report(
          p.name,
          'dependency',
          new Error('a dependency failed to install'),
        );
        continue;
      }
      this.install(p);
    }
  }

  private context(rec: {
    disposers: (() => void)[];
    contributions: string[];
  }): PluginContext {
    const g = this.grid;
    const add = <T>(list: T[], item: T, kind: string, label: string) => {
      list.push(item);
      rec.contributions.push(`${kind}:${label}`);
      rec.disposers.push(() => {
        const i = list.indexOf(item);
        if (i >= 0) list.splice(i, 1);
      });
      g.requestUpdate();
    };
    const labelled = (kind: string, id: string, label: unknown) => {
      if (!label)
        devWarn(
          'war-tree-grid',
          `plugin ${kind} "${id}" has no accessible label`,
          true,
        );
    };
    return {
      api: g.api,
      registerCommand: (c) => {
        rec.disposers.push(g.commandRegistry.register(c));
        rec.contributions.push(`command:${c.id}`);
      },
      registerMenuItem: (item) => {
        labelled('menu item', item.id, item.label ?? item.command);
        add(this.menuItems, item, 'menu', item.id);
      },
      registerColumnMenuItem: (item) => {
        labelled('column menu item', item.id, item.label ?? item.command);
        add(this.columnMenuItems, item, 'column-menu', item.id);
      },
      registerToolbarItem: (item) => {
        labelled('toolbar item', item.id, item.label);
        add(this.toolbarItems, item, 'toolbar', item.id);
      },
      registerStatusPanel: (panel) => {
        labelled('status panel', panel.id, panel.label);
        add(this.statusPanels, panel, 'status', panel.id);
      },
      registerStateSlice: (name, slice) => {
        this.slices.set(name, slice);
        rec.contributions.push(`slice:${name}`);
        rec.disposers.push(() => this.slices.delete(name));
      },
      extendApi: (name, value) => {
        const api = g.api as unknown as Record<string, unknown>;
        if (name in api) {
          devWarn('war-tree-grid', `plugin cannot override api.${name}`, true);
          return;
        }
        api[name] = value;
        rec.contributions.push(`api:${name}`);
        rec.disposers.push(() => void delete api[name]);
      },
      on: (name, listener) => {
        const off = g.api.on(name, listener);
        rec.contributions.push(`listener:${name}`);
        rec.disposers.push(off);
      },
    };
  }

  install(plugin: Plugin): boolean {
    if (this.installed.has(plugin.name)) {
      this.report(
        plugin.name,
        'duplicate',
        new Error('a plugin with this name is already installed'),
      );
      return false;
    }
    const rec = {
      disposers: [] as (() => void)[],
      contributions: [] as string[],
    };
    const ctx = this.context(rec);
    const entry: Installed = { plugin, ...rec, status: 'installed', ctx };
    this.installed.set(plugin.name, entry);
    try {
      const r = plugin.install(ctx);
      if (r && typeof r.catch === 'function')
        r.catch((e) => this.disable(plugin.name, 'install', e));
      try {
        plugin.ready?.(ctx);
      } catch (e) {
        this.report(plugin.name, 'ready', e);
      }
      (
        this.grid as unknown as {
          emit(n: string, d: unknown, o: { cancelable: boolean }): boolean;
        }
      ).emit(
        'plugin-installed',
        { name: plugin.name, version: plugin.version },
        { cancelable: false },
      );
      return true;
    } catch (e) {
      this.disable(plugin.name, 'install', e);
      return false;
    }
  }
  private disable(
    name: string,
    phase: PluginError['phase'],
    error: unknown,
  ): void {
    const rec = this.installed.get(name);
    if (!rec) return;
    this.cleanup(rec);
    rec.status = 'disabled';
    this.report(name, phase, error);
  }
  private cleanup(rec: Installed): void {
    for (const d of rec.disposers.splice(0).reverse()) {
      try {
        d();
      } catch {
        /* a failing disposer must not block the others */
      }
    }
    rec.contributions = [];
    this.grid.requestUpdate();
  }
  uninstall(name: string): boolean {
    const rec = this.installed.get(name);
    if (!rec) return false;
    for (const other of this.installed.values())
      if (
        other !== rec &&
        other.status === 'installed' &&
        (other.plugin.dependsOn ?? []).some((d) => d.split('@')[0] === name)
      )
        this.uninstall(other.plugin.name);
    try {
      rec.plugin.destroy?.(rec.ctx);
    } catch (e) {
      this.report(name, 'destroy', e);
    }
    this.cleanup(rec);
    this.installed.delete(name);
    (
      this.grid as unknown as {
        emit(n: string, d: unknown, o: { cancelable: boolean }): boolean;
      }
    ).emit('plugin-uninstalled', { name }, { cancelable: false });
    return true;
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
