/**
 * Command registry of war-tree-grid (A13-F15). Commands are registered once
 * and referenced by id from the toolbar, the context menu and the column menu,
 * so behaviour and the enabled state stay identical on every surface.
 */
import type { WarTreeGrid } from './war-tree-grid.js';
import type { PropertyDeclarations } from 'lit';
import { treeDensityPresets } from './tree-columns.js';
import { devWarn } from '../../base/dev-warn.js';
import { treeParseShortcut, RESERVED, treeShortcutHint, treeShortcutMatches } from './tree-shortcuts.js';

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
    return this.grid;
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
    let entry = command;
    if (command.shortcut) {
      const p = treeParseShortcut(command.shortcut);
      const bare = !p.mod && !p.ctrl && !p.alt && !p.meta;
      if (!p.key || (bare && RESERVED.has(p.key))) {
        devWarn(
          'war-tree-grid',
          `shortcut "${command.shortcut}" of command "${command.id}" conflicts with built-in navigation and was rejected`,
          true,
        );
        entry = { ...command, shortcut: undefined };
      } else {
        const clash = [...this.map.values()].find(
          (c) =>
            c.id !== command.id &&
            c.shortcut &&
            JSON.stringify(treeParseShortcut(c.shortcut)) === JSON.stringify(p),
        );
        if (clash)
          devWarn(
            'war-tree-grid',
            `shortcut "${command.shortcut}" of command "${command.id}" conflicts with command "${clash.id}"`,
            true,
          );
      }
    }
    this.map.set(entry.id, entry);
    this.version++;
    this.grid.requestUpdate();
    return () => this.unregister(command.id);
  }
  setShortcut(id: string, shortcut: string | undefined): boolean {
    const c = this.map.get(id);
    if (!c) return false;
    this.map.delete(id);
    this.register({ ...c, shortcut });
    return true;
  }
  shortcutList(): { id: string; label: string; shortcut: string }[] {
    return this.list()
      .filter((c) => c.shortcut)
      .map((c) => ({
        id: c.id,
        label: c.label ?? c.id,
        shortcut: treeShortcutHint(c.shortcut!),
      }));
  }
  /** Runs the command whose shortcut matches; false when none applies. */
  onKeydown(event: KeyboardEvent): boolean {
    if (event.isComposing) return false;
    const inEditor = !!(event.target as HTMLElement | null)?.closest?.(
      'input,select,textarea,[contenteditable],[data-custom-editor]',
    );
    for (const c of this.map.values()) {
      if (!c.shortcut || !treeShortcutMatches(c.shortcut, event)) continue;
      if (inEditor && !c.allowInEditor) continue;
      const focus = this.grid.a11y.focusedCell;
      const ctx = { key: focus?.rowId, columnId: focus?.colId };
      if (!this.canExecute(c.id, ctx)) return false;
      event.preventDefault();
      void this.execute(c.id, ctx).catch(() => undefined);
      return true;
    }
    return false;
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
  async execute(
    id: string,
    context: Partial<CommandContext> = {},
  ): Promise<unknown> {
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
export { treeParseShortcut, treeShortcutMatches, treeShortcutHint, treeShortcutAria } from './tree-shortcuts.js';
