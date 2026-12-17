import type { OpenMenu, TreeMenuProps, ContextMenuConfig, ContextMenuContext, ColumnMenuConfig, ContextMenuItem } from './tree-menu-types.js';
import type { WarTreeGrid } from './war-tree-grid.js';

/** State, configuration, anchors and closing of the context and column menus. */
export abstract class TreeMenuBase {
  open: OpenMenu | undefined;

  protected seq = 0;

  protected press: ReturnType<typeof setTimeout> | undefined;

  protected typed = '';

  protected typedAt = 0;

  protected needsPlace = false;

  protected needsFocus = false;


  constructor(protected readonly grid: WarTreeGrid) {}


  protected fire(name: string, detail: unknown): void {
    (
      this.grid as unknown as {
        emit(n: string, d: unknown, o: { cancelable: boolean }): boolean;
      }
    ).emit(name, detail, { cancelable: false });
  }

  protected msg(key: string, fallback: string): string {
    const v = this.grid.intl.getMessage(key);
    return !v || v === key ? fallback : v;
  }

  protected get g(): TreeMenuProps {
    return this.grid;
  }

  protected get config(): ContextMenuConfig | undefined {
    const c = this.g.contextMenu;
    if (!c && !this.g.getContextMenuItems) return undefined;
    return typeof c === 'object' ? c : {};
  }

  get enabled(): boolean {
    return this.config !== undefined;
  }

  get isOpen(): boolean {
    return !!this.open;
  }

  protected stillExists(): boolean {
    const o = this.open;
    if (!o) return true;
    if (o.column) return this.grid.fieldsInOrder().includes(o.columnId);
    return !!this.grid.getNodeById(o.key);
  }

  protected element(): HTMLElement | null {
    return (
      this.grid.renderRoot?.querySelector<HTMLElement>('.ctx-menu') ?? null
    );
  }

  protected activeEl(): HTMLElement | null {
    const root = this.element();
    if (!root || !this.open) return null;
    const path = this.open.active;
    let menu: HTMLElement = root;
    for (let d = 0; d < path.length; d++) {
      const items = [...menu.children].filter(
        (c) => c.getAttribute('role') === 'menuitem',
      ) as HTMLElement[];
      const it = items[path[d]!];
      if (!it) return menu;
      if (d === path.length - 1) return it;
      const sub = it.nextElementSibling as HTMLElement | null;
      if (!sub) return it;
      menu = sub;
    }
    return menu;
  }


  // ------------------------------------------------------------ resolving

  protected contextFor(key: string, columnId: string): ContextMenuContext {
    const selection = this.grid.getSelectedKeys();
    const nodes =
      selection.length > 1 && selection.includes(key) ? [...selection] : [key];
    return {
      node: this.grid.getNodeById(key)?.row,
      key,
      columnId,
      nodes,
      selection,
      api: this.grid.api,
    };
  }


  get columnMenuEnabled(): boolean {
    const g = this.grid as unknown as { columnMenu?: unknown };
    return (
      !!this.g.getColumnMenuItems ||
      (typeof g.columnMenu === 'object' && g.columnMenu !== null)
    );
  }

  protected columnConfig(): ColumnMenuConfig {
    const c = (this.grid as unknown as { columnMenu?: unknown }).columnMenu;
    return typeof c === 'object' && c ? c : {};
  }

  columnSuppressed(id: string): boolean {
    const def = this.grid.colsUi.cols
      .leaves(true)
      .find((l) => l.id === id)?.def;
    return !!def?.suppressColumnMenu;
  }

  protected cellRect(key: string, col: string): { x: number; y: number } {
    const el = this.grid.renderRoot?.querySelector<HTMLElement>(
      `.row[data-key="${CSS.escape(key)}"] .cell[data-field="${CSS.escape(col)}"]`,
    );
    const r = el?.getBoundingClientRect();
    return { x: r?.left ?? 0, y: (r?.top ?? 0) + (r?.height ?? 0) };
  }

  close(restoreFocus = true): void {
    const o = this.open;
    if (!o) return;
    this.open = undefined;
    this.seq++;
    this.grid.requestUpdate();
    this.fire(
      o.column ? 'column-menu-close' : 'context-menu-close',
      o.column ? { columnId: o.columnId } : { key: o.key },
    );
    if (restoreFocus) o.returnTo?.focus();
  }

  dispose(): void {
    clearTimeout(this.press);
  }


  protected levelItems(path: readonly number[]): ContextMenuItem[] {
    let list = this.open?.items ?? [];
    for (let d = 0; d < path.length - 1; d++) {
      list = (list[path[d]!]?.subMenu as ContextMenuItem[] | undefined) ?? [];
    }
    return list;
  }
}
