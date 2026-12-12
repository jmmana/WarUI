/**
 * Command registry of war-tree-grid (A13-F15). Commands are registered once
 * and referenced by id from the toolbar, the context menu and the column menu,
 * so behaviour and the enabled state stay identical on every surface.
 */
import { type PropertyDeclarations } from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import { treeDensityPresets } from './tree-columns.js';
import type { WarTreeGrid } from './war-tree-grid.js';

export interface CommandContext {
  api: WarTreeGrid['api'];
  key?: string;
  columnId?: string;
  nodes?: readonly string[];
}

export interface Command {
  id: string;
  label?: string;
  icon?: string;
  shortcut?: string;
  allowInEditor?: boolean;
  run: (context: CommandContext) => unknown;
  isEnabled?: (context: CommandContext) => boolean;
}

export interface TreeCommandProps {
  commands?: readonly Command[];
  onCommandExecuted?: (detail: {
    id: string;
    result: unknown;
    context: CommandContext;
  }) => void;
}

export class TreeCommands {
  static properties: PropertyDeclarations = {
    commands: { attribute: false },
    onCommandExecuted: { attribute: false },
  };

  private readonly map = new Map<string, Command>();
  private fromProp: readonly Command[] | undefined;
  /** Bumped whenever the registry changes so surfaces re-render. */
  version = 0;

  constructor(private readonly grid: WarTreeGrid) {
    const g = grid;
    const cmd = (c: Command) => this.map.set(c.id, c);
    cmd({
      id: 'tree.expandAll',
      label: 'Expand all',
      run: () => g.expandAll(),
      isEnabled: () => this.hasCollapsed(),
    });
    cmd({
      id: 'tree.collapseAll',
      label: 'Collapse all',
      run: () => g.collapseAll(),
      isEnabled: () => this.hasExpanded(),
    });
    cmd({
      id: 'tree.density',
      label: 'Density',
      run: () => this.cycleDensity(),
    });
    cmd({
      id: 'tree.export',
      label: 'Export',
      run: () => g.exportCsv(),
    });
    cmd({
      id: 'tree.quickFilter',
      label: 'Quick filter',
      run: () =>
        g.renderRoot?.querySelector<HTMLInputElement>('.tb-search')?.focus(),
    });
  }

  private get g(): TreeCommandProps {
    return this.grid as unknown as TreeCommandProps;
  }
  private hasCollapsed(): boolean {
    let found = false;
    this.grid.forEachNode((n) => {
      if (!found && n.children?.length && !this.grid.api.isExpanded(n.id))
        found = true;
    });
    return found;
  }
  private hasExpanded(): boolean {
    let found = false;
    this.grid.forEachNode((n) => {
      if (!found && n.children?.length && this.grid.api.isExpanded(n.id))
        found = true;
    });
    return found;
  }
  cycleDensity(): string | undefined {
    const names = ['compact', 'comfortable', 'spacious'].filter(
      (n) => n in treeDensityPresets(),
    );
    const list = names.length ? names : Object.keys(treeDensityPresets());
    const g = this.grid as unknown as { density?: string };
    const next = list[(list.indexOf(g.density ?? '') + 1) % list.length];
    g.density = next;
    return next;
  }

  sync(changed: Map<string, unknown>): void {
    if (changed.has('commands') && this.g.commands !== this.fromProp) {
      for (const c of this.fromProp ?? []) this.map.delete(c.id);
      this.fromProp = this.g.commands;
      for (const c of this.fromProp ?? []) this.register(c);
    }
  }

  register(command: Command): () => void {
    if (this.map.has(command.id) && !this.fromProp?.includes(command))
      devWarn('war-tree-grid', `command "${command.id}" replaced`, true);
    this.map.set(command.id, command);
    this.version++;
    this.grid.requestUpdate();
    return () => this.unregister(command.id);
  }
  unregister(id: string): boolean {
    const had = this.map.delete(id);
    if (had) {
      this.version++;
      this.grid.requestUpdate();
    }
    return had;
  }
  get(id: string): Command | undefined {
    return this.map.get(id);
  }
  list(): Command[] {
    return [...this.map.values()];
  }
  canExecute(id: string, context: Partial<CommandContext> = {}): boolean {
    const c = this.map.get(id);
    if (!c) return false;
    try {
      return c.isEnabled ? c.isEnabled(this.context(context)) : true;
    } catch {
      return false;
    }
  }
  context(partial: Partial<CommandContext> = {}): CommandContext {
    return { api: this.grid.api, ...partial };
  }
  async execute(id: string, context: Partial<CommandContext> = {}): Promise<unknown> {
    const c = this.map.get(id);
    if (!c) throw new Error(`Unknown command "${id}"`);
    const ctx = this.context(context);
    if (!this.canExecute(id, context))
      throw new Error(`Command "${id}" is disabled`);
    const result = await c.run(ctx);
    this.g.onCommandExecuted?.({ id, result, context: ctx });
    (
      this.grid as unknown as {
        emit(n: string, d: unknown, o: { cancelable: boolean }): boolean;
      }
    ).emit('command-executed', { id }, { cancelable: false });
    return result;
  }
}
