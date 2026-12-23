import type { ContextMenuItem } from './tree-menu-types.js';
import { devWarn } from '../../base/dev-warn.js';
import { treeShortcutHint, treeShortcutAria } from './tree-commands.js';
import { TreeMenuBase } from './tree-menu-base.js';

/** Built-in and normalized items of the context menu. */
export abstract class TreeMenuItems extends TreeMenuBase {
  protected builtIn(id: string): ContextMenuItem | undefined {
    const g = this.grid;
    const t = (k: string, d: string) => this.msg(`menu.${k}`, d);
    switch (id) {
      case 'separator':
        return { id: 'separator', separator: true };
      case 'expandSubtree':
        return {
          id,
          label: t('expandSubtree', 'Expand subtree'),
          action: (c) => {
            for (const k of c.nodes) g.expandSubtree(k);
          },
        };
      case 'collapseSubtree':
        return {
          id,
          label: t('collapseSubtree', 'Collapse subtree'),
          action: (c) => {
            for (const k of c.nodes) g.api.collapseNode(k);
          },
        };
      default:
        return this.clipboardItem(id);
    }
  }


  /** Builds the copy and export items of the context menu. */
  protected clipboardItem(id: string): ContextMenuItem | undefined {
    const g = this.grid;
    const t = (k: string, d: string) => this.msg(`menu.${k}`, d);
    switch (id) {
      case 'copy':
        return {
          id,
          label: t('copy', 'Copy'),
          shortcut: 'Ctrl+C',
          action: (c) => {
            if (c.nodes.join() !== c.selection.join())
              g.api.selectNodes(c.nodes);
            g.clip.copySelection();
          },
        };
      case 'exportNode':
        return {
          id,
          label: t('exportNode', 'Export'),
          action: async (c) => {
            if (c.nodes.join() !== c.selection.join())
              g.api.selectNodes(c.nodes);
            await g.exportCsv({
              scope: 'selected',
              includeDescendantsOfSelected: true,
              download: false,
            } as never);
          },
        };
      default:
        return undefined;
    }
  }

  protected normalize(
    list: readonly (ContextMenuItem | string)[],
  ): ContextMenuItem[] {
    const out: ContextMenuItem[] = [];
    for (const it of list) {
      let item = typeof it === 'string' ? this.builtIn(it) : { ...it };
      if (!item && typeof it === 'string' && this.grid.commandRegistry.get(it))
        item = { id: it, command: it };
      if (!item) {
        devWarn(
          'war-tree-grid',
          `unknown context menu item "${typeof it === 'string' ? it : it.id}"`,
          true,
        );
        continue;
      }
      if (item.command) {
        const cmd = this.grid.commandRegistry.get(item.command);
        if (!cmd) continue;
        const target = this.open;
        const ctx = {
          key: target?.key,
          columnId: target?.columnId,
          nodes: target?.nodes,
        };
        item.label ??= cmd.label ?? cmd.id;
        item.shortcut ??= cmd.shortcut
          ? treeShortcutHint(cmd.shortcut)
          : undefined;
        item.disabled ||= !this.grid.commandRegistry.canExecute(
          item.command,
          ctx,
        );
        const id = item.command;
        item.action ??= () =>
          void this.grid.commandRegistry
            .execute(id, ctx)
            .catch(() => undefined);
        (item as { aria?: string }).aria = cmd.shortcut
          ? treeShortcutAria(cmd.shortcut)
          : undefined;
      }
      if (item.subMenu) item.subMenu = this.normalize(item.subMenu);
      out.push(item);
    }
    return out;
  }
}
