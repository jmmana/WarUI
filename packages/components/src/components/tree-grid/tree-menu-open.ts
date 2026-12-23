import type { ContextMenuItem, ContextMenuContext, ColumnMenuContext } from './tree-menu-types.js';
import type { WarTreeGrid } from './war-tree-grid.js';
import { TreeMenuColumnItems } from './tree-menu-column-items.js';

/** Opening the context menu and the column menu. */
export abstract class TreeMenuOpen extends TreeMenuColumnItems {
  // ---------------------------------------------------------------- open

  async show(
    key: string,
    columnId?: string,
    point?: { x: number; y: number },
  ): Promise<boolean> {
    if (!this.enabled || !this.grid.getNodeById(key)) return false;
    const cfg = this.config!;
    const col = columnId ?? this.grid.treeField;
    const ctx = this.contextFor(key, col);
    const id = ++this.seq;
    const rect = this.cellRect(key, col);
    const returnTo =
      this.grid.renderRoot?.querySelector<HTMLElement>(
        `.row[data-key="${CSS.escape(key)}"] .cell[data-field="${CSS.escape(col)}"]`,
      ) ?? undefined;
    const base =
      cfg.items ??
      (cfg.builtIn === false
        ? []
        : ['expandSubtree', 'collapseSubtree', 'copy']);
    this.openLoadingMenu(key, col, point, rect, ctx, returnTo);
    let list: readonly (ContextMenuItem | string)[] = [
      ...base,
      ...this.grid.pluginHost.menuItems,
    ];
    try {
      const custom = this.g.getContextMenuItems;
      if (custom) {
        const res = custom({ ...ctx });
        list = [
          ...(res instanceof Promise ? await res : res),
          ...this.grid.pluginHost.menuItems,
        ];
      }
    } catch (error) {
      if (id !== this.seq || !this.open) return false;
      this.open.loading = false;
      this.open.error = error instanceof Error ? error.message : String(error);
      this.grid.requestUpdate();
      this.needsFocus = true;
      return true;
    }
    if (id !== this.seq || !this.open) return false;
    this.finishMenuOpen(list, key, col, ctx);
    return true;
  }

  /** Opens the menu in its loading state at the cell. */
  protected openLoadingMenu(
    key: string,
    col: string,
    point: { x: number; y: number } | undefined,
    rect: { x: number; y: number },
    ctx: ContextMenuContext,
    returnTo: HTMLElement | undefined,
  ) {
    this.open = {
      key,
      columnId: col,
      x: point?.x ?? rect.x,
      y: point?.y ?? rect.y,
      nodes: ctx.nodes as string[],
      items: [],
      loading: true,
      active: [0],
      returnTo,
    };
    this.needsPlace = true;
    this.grid.requestUpdate();
  }


  /** Fills the open menu with its items and reports the opening. */
  protected finishMenuOpen(
    list: readonly (string | ContextMenuItem)[],
    key: string,
    col: string,
    ctx: ContextMenuContext,
  ) {
    const items = this.normalize(list);
    this.open!.items = items;
    this.open!.loading = false;
    this.open!.active = [
      Math.max(
        0,
        items.findIndex((i) => !i.disabled && !i.separator),
      ),
    ];
    this.needsFocus = true;
    this.grid.requestUpdate();
    this.fire('context-menu-open', {
      key,
      columnId: col,
      items: items.map((i) => i.id),
    });
    this.g.onContextMenuOpen?.({ ...ctx, items });
  }

  async showColumn(
    columnId: string,
    point?: { x: number; y: number },
    anchor?: HTMLElement,
  ): Promise<boolean> {
    const g = this.grid;
    if (!this.columnMenuEnabled || !g.fieldsInOrder().includes(columnId))
      return false;
    if (this.columnSuppressed(columnId)) return false;
    const def = g.colsUi.cols.leaves(true).find((l) => l.id === columnId)?.def;
    const ctx: ColumnMenuContext = {
      columnId,
      header: typeof def?.header === 'string' ? def.header : columnId,
      api: g.api,
    };
    const id = ++this.seq;
    const r = anchor?.getBoundingClientRect();
    this.openLoadingColumnMenu(columnId, point, r, anchor, g);
    let list: readonly (ContextMenuItem | string)[] =
      this.getDefaultColumnItems();
    try {
      const custom = this.g.getColumnMenuItems;
      if (custom) {
        const res = custom(ctx);
        list = [
          ...(res instanceof Promise ? await res : res),
          ...this.grid.pluginHost.columnMenuItems,
        ];
      }
    } catch (error) {
      if (id !== this.seq || !this.open) return false;
      this.open.loading = false;
      this.open.error = error instanceof Error ? error.message : String(error);
      g.requestUpdate();
      this.needsFocus = true;
      return true;
    }
    if (id !== this.seq || !this.open) return false;
    this.finishColumnMenuOpen(list, columnId, g, ctx);
    return true;
  }


  /** Opens the column menu in its loading state. */
  protected openLoadingColumnMenu(
    columnId: string,
    point: { x: number; y: number } | undefined,
    r: DOMRect | undefined,
    anchor: HTMLElement | undefined,
    g: WarTreeGrid,
  ) {
    this.open = {
      key: '',
      columnId,
      column: true,
      x: point?.x ?? r?.left ?? 0,
      y: point?.y ?? (r ? r.top + r.height : 0),
      nodes: [],
      items: [],
      loading: true,
      active: [0],
      returnTo:
        anchor ??
        g.renderRoot?.querySelector<HTMLElement>(
          `.hcell[data-col="${CSS.escape(columnId)}"]`,
        ) ??
        undefined,
    };
    this.needsPlace = true;
    g.requestUpdate();
  }


  /** Fills the open column menu with its items and reports the opening. */
  protected finishColumnMenuOpen(
    list: readonly (string | ContextMenuItem)[],
    columnId: string,
    g: WarTreeGrid,
    ctx: ColumnMenuContext,
  ) {
    const items = this.normalizeColumn(list, columnId);
    this.open!.items = items;
    this.open!.loading = false;
    this.open!.active = [
      Math.max(
        0,
        items.findIndex((i) => !i.disabled && !i.separator),
      ),
    ];
    this.needsFocus = true;
    g.requestUpdate();
    this.fire('column-menu-open', { columnId, items: items.map((i) => i.id) });
    this.g.onColumnMenuOpen?.({ ...ctx, items });
  }
}
