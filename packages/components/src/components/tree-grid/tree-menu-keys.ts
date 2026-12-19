import type { ContextMenuItem, OpenMenu, ContextMenuContext } from './tree-menu-types.js';
import { devWarn } from '../../base/dev-warn.js';
import { TreeMenuOpen } from './tree-menu-open.js';

/** Pointer and keyboard handling of the open menus. */
export abstract class TreeMenuKeys extends TreeMenuOpen {
  onHeaderKey(event: KeyboardEvent, columnId: string): boolean {
    if (!this.columnMenuEnabled || this.open) return false;
    if (event.altKey && event.key === 'ArrowDown') {
      event.preventDefault();
      void this.showColumn(columnId);
      return true;
    }
    return false;
  }


  // -------------------------------------------------------------- events

  onContextMenu = (event: MouseEvent): void => {
    if (!this.enabled) return;
    const row = (event.target as HTMLElement).closest<HTMLElement>(
      '.row[data-key]',
    );
    const suppress = this.g.suppressBrowserContextMenu !== false;
    if (!row) {
      if (suppress) event.preventDefault();
      this.close(false);
      return;
    }
    if (suppress) event.preventDefault();
    const cell = (event.target as HTMLElement).closest<HTMLElement>(
      '.cell[data-field]',
    );
    void this.show(row.dataset['key']!, cell?.dataset['field'], {
      x: event.clientX,
      y: event.clientY,
    });
  };

  onKeydown(event: KeyboardEvent): boolean {
    if (!this.enabled || this.open) return false;
    if (
      event.key === 'ContextMenu' ||
      (event.key === 'F10' && event.shiftKey)
    ) {
      const cell = this.grid.a11y.focusedCell;
      if (!cell) return false;
      event.preventDefault();
      void this.show(cell.rowId, cell.colId);
      return true;
    }
    return false;
  }

  onPointerDown(event: PointerEvent): void {
    if (!this.enabled || event.pointerType !== 'touch') return;
    const row = (event.target as HTMLElement).closest<HTMLElement>(
      '.row[data-key]',
    );
    if (!row) return;
    clearTimeout(this.press);
    const cell = (event.target as HTMLElement).closest<HTMLElement>(
      '.cell[data-field]',
    );
    this.press = setTimeout(() => {
      void this.show(row.dataset['key']!, cell?.dataset['field'], {
        x: event.clientX,
        y: event.clientY,
      });
    }, this.config?.longPressMs ?? 500);
  }

  cancelPress(): void {
    clearTimeout(this.press);
  }

  protected onMenuKey = (event: KeyboardEvent): void => {
    const o = this.open;
    if (!o) return;
    const path = [...o.active];
    const list = this.levelItems(path);
    const move = (dir: 1 | -1) => {
      const n = list.length;
      if (!n) return;
      let i = path[path.length - 1]!;
      for (let s = 0; s < n; s++) {
        i = (i + dir + n) % n;
        if (!list[i]!.separator && !list[i]!.disabled) break;
      }
      path[path.length - 1] = i;
      o.active = path;
    };
    const cur = list[path[path.length - 1]!];
    let handled = true;
    switch (event.key) {
      case 'ArrowDown':
        move(1);
        break;
      case 'ArrowUp':
        move(-1);
        break;
      case 'Home':
        path[path.length - 1] = list.findIndex(
          (i) => !i.separator && !i.disabled,
        );
        o.active = path;
        break;
      case 'End':
        path[path.length - 1] =
          list.length -
          1 -
          [...list].reverse().findIndex((i) => !i.separator && !i.disabled);
        o.active = path;
        break;
      default:
        handled = this.handleItemKey(event, list, path, o, cur);
    }
    if (handled) {
      event.preventDefault();
      event.stopPropagation();
      this.needsFocus = !!this.open;
      this.grid.requestUpdate();
    }
  };

  /** Handles the submenu, close, activate and type-ahead keys of an open menu. */
  protected handleItemKey(
    event: KeyboardEvent,
    list: ContextMenuItem[],
    path: number[],
    o: OpenMenu,
    cur: ContextMenuItem | undefined,
  ): boolean {
    let handled = true;
    switch (event.key) {
      case 'ArrowRight':
        if (cur?.subMenu?.length && !cur.disabled) o.active = [...path, 0];
        else handled = false;
        break;
      case 'ArrowLeft':
        if (path.length > 1) o.active = path.slice(0, -1);
        else handled = false;
        break;
      case 'Escape':
        if (path.length > 1) o.active = path.slice(0, -1);
        else this.close();
        break;
      case 'Tab':
        this.close(false);
        handled = false;
        break;
      case 'Enter':
      case ' ':
        if (cur) void this.activate(cur);
        break;
      default:
        handled = this.focusTypedItem(event, list, path, o);
    }
    return handled;
  }


  /** Focuses the item whose label starts with the typed text. */
  protected focusTypedItem(
    event: KeyboardEvent,
    list: ContextMenuItem[],
    path: number[],
    o: OpenMenu,
  ): boolean {
    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey) {
      const now = Date.now();
      this.typed =
        now - this.typedAt > 600 ? event.key : this.typed + event.key;
      this.typedAt = now;
      const q = this.typed.toLowerCase();
      const at = list.findIndex(
        (i) => !i.disabled && (i.label ?? i.id).toLowerCase().startsWith(q),
      );
      if (at >= 0) {
        path[path.length - 1] = at;
        o.active = path;
      }
      return true;
    }
    return false;
  }


  async activate(item: ContextMenuItem): Promise<void> {
    const o = this.open;
    if (!o || item.disabled || item.separator) return;
    if (item.subMenu?.length) {
      const path = [...o.active];
      o.active = [...path, 0];
      this.needsFocus = true;
      this.grid.requestUpdate();
      return;
    }
    const ctx = o.column
      ? ({
          ...this.contextFor('', o.columnId),
          key: '',
          nodes: [],
        } as ContextMenuContext)
      : this.contextFor(o.key, o.columnId);
    if (!o.column) ctx.nodes = o.nodes;
    this.close();
    try {
      await item.action?.(ctx);
    } catch (error) {
      devWarn(
        'war-tree-grid',
        `context menu action "${item.id}" failed: ${String(error)}`,
        true,
      );
    }
  }
}
