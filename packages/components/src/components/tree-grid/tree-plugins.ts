/**
 * Plugin system of war-tree-grid (A13-F19). A plugin has a name, a version,
 * dependencies and install/ready/destroy hooks, and contributes commands,
 * menu items, toolbar items, status panels, state slices and API methods
 * through its context. Everything it registers is removed again on uninstall.
 */
import type { PropertyDeclarations, PropertyValues } from 'lit';
import { type Plugin, treeSatisfies, type PluginContext, type Installed, type PluginError } from './tree-plugins-types.js';
import { devWarn } from '../../base/dev-warn.js';
import { TreePluginsRegistry } from './tree-plugins-registry.js';

export class TreePlugins extends TreePluginsRegistry {
  static properties: PropertyDeclarations = {
    plugins: { attribute: false },
    onPluginError: { attribute: false },
  };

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

  /** Installs plugins in dependency order; cycles and missing dependencies are reported. */
  installAll(list: readonly Plugin[]): void {
    const pending = this.collectPendingPlugins(list);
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
    this.installOrdered(pending, visit, order);
  }

  /** Collects the plugins to install, reporting duplicates. */
  private collectPendingPlugins(list: readonly Plugin[]) {
    const pending = new Map<string, Plugin>();
    for (const p of list) {
      if (this.installed.has(p.name) || pending.has(p.name)) {
        this.report(
          p.name,
          'duplicate',
          new Error('a plugin with this name is already installed')
        );
        continue;
      }
      pending.set(p.name, p);
    }
    return pending;
  }

  /** Installs the ordered plugins, skipping those whose dependency failed. */
  private installOrdered(pending: Map<string, Plugin>, visit: (p: Plugin, path: string[]) => boolean, order: Plugin[]) {
    for (const p of pending.values()) visit(p, []);
    const failed = new Set(pending.keys());
    for (const p of order) failed.delete(p.name);
    for (const p of order) {
      const broken = (p.dependsOn ?? []).some((d) => failed.has(d.split('@')[0]!)
      );
      if (broken) {
        this.report(
          p.name,
          'dependency',
          new Error('a dependency failed to install')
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
    const { g, labelled, add } = this.createContributionHelpers(rec);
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

  /** Creates the helpers that record the contributions of a plugin. */
  private createContributionHelpers(rec: { disposers: (() => void)[]; contributions: string[]; }) {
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
          true
        );
    };
    return { g, labelled, add };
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
}

export type { TreeApiExtensions, PluginStateSlice, PluginContext, Plugin, PluginError, TreePluginProps } from './tree-plugins-types.js';

export { definePlugin, treeSatisfies } from './tree-plugins-types.js';
