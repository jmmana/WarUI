import type { ContextMenuItem } from './tree-menu-types.js';
import { devWarn } from '../../base/dev-warn.js';
import { TreeMenuItems } from './tree-menu-items.js';

/** Built-in and normalized items of the column menu. */
export abstract class TreeMenuColumnItems extends TreeMenuItems {
  protected columnBuiltIn(id: string, col: string): ContextMenuItem | undefined {
    const g = this.grid;
    const t = (k: string, d: string) => this.msg(`columnMenu.${k}`, d);
    const visible = g.fieldsInOrder();
    const isTree = col === g.treeField;
    const cfg = this.columnConfig();
    switch (id) {
      case 'separator':
        return { id, separator: true };
      case 'sortAsc':
      case 'sortDesc':
        return {
          id,
          label: t(id, id === 'sortAsc' ? 'Sort ascending' : 'Sort descending'),
          action: () => {
            g.setSortModel([
              { colId: col, sort: id === 'sortAsc' ? 'asc' : 'desc' },
            ]);
          },
        };
      case 'clearSort':
        return {
          id,
          label: t(id, 'Clear sort'),
          action: () => void g.setSortModel([]),
        };
      default:
        return this.columnPinItem(id, col);
    }
  }


  /** Builds the pin and auto-size items of the column menu. */
  protected columnPinItem(id: string, col: string): ContextMenuItem | undefined {
    const g = this.grid;
    const t = (k: string, d: string) => this.msg(`columnMenu.${k}`, d);
    switch (id) {
      case 'pinLeft':
        return {
          id,
          label: t(id, 'Pin left'),
          action: () => g.pinColumn(col, 'left'),
        };
      case 'pinRight':
        return {
          id,
          label: t(id, 'Pin right'),
          action: () => g.pinColumn(col, 'right'),
        };
      case 'unpin':
        return { id, label: t(id, 'Unpin'), action: () => g.unpinColumn(col) };
      case 'autoSize':
        return {
          id,
          label: t(id, 'Auto-size'),
          action: () => void g.autoSizeColumn(col),
        };
      default:
        return this.columnLayoutItem(id, col);
    }
  }


  /** Builds the hide, filter, choose and reset items of the column menu. */
  protected columnLayoutItem(
    id: string,
    col: string,
  ): ContextMenuItem | undefined {
    const g = this.grid;
    const t = (k: string, d: string) => this.msg(`columnMenu.${k}`, d);
    const visible = g.fieldsInOrder();
    const isTree = col === g.treeField;
    const cfg = this.columnConfig();
    switch (id) {
      case 'hide':
        return {
          id,
          label: t(id, 'Hide column'),
          disabled: visible.length <= 1 || (isTree && !cfg.allowHideTree),
          action: () => void g.setColumnVisible(col, false),
        };
      case 'filter':
        return {
          id,
          label: t(id, 'Filter…'),
          action: () => g.queryUi.toggleMenu(col),
        };
      case 'reset':
        return {
          id,
          label: t(id, 'Reset columns'),
          action: () => g.resetColumnState(),
        };
      default:
        return this.columnChooseItem(id, col);
    }
  }


  /** Builds the choose-columns item with a check mark per column. */
  protected columnChooseItem(
    id: string,
    col: string,
  ): ContextMenuItem | undefined {
    const g = this.grid;
    const t = (k: string, d: string) => this.msg(`columnMenu.${k}`, d);
    const visible = g.fieldsInOrder();
    const cfg = this.columnConfig();
    switch (id) {
      case 'chooseColumns':
        return {
          id,
          label: t(id, 'Choose columns'),
          subMenu: g.colsUi.cols
            .leaves(true)
            .map((l) => l.id)
            .map((cid) => {
              const on = visible.includes(cid);
              const def = g.colsUi.cols
                .leaves(true)
                .find((l) => l.id === cid)?.def;
              return {
                id: `col:${cid}`,
                label: `${on ? '✓ ' : '   '}${def?.header ?? cid}`,
                disabled:
                  on &&
                  (visible.length <= 1 ||
                    (cid === g.treeField && !cfg.allowHideTree)),
                action: () => void g.setColumnVisible(cid, !on),
              };
            }),
        };
      default:
        return undefined;
    }
  }

  /** Lists the configured or default items of the column menu. */
  protected getDefaultColumnItems(): readonly (string | ContextMenuItem)[] {
    return (
      this.columnConfig().items ?? [
        'sortAsc',
        'sortDesc',
        'clearSort',
        'separator',
        'pinLeft',
        'pinRight',
        'unpin',
        'separator',
        'autoSize',
        'hide',
        'chooseColumns',
        'filter',
        'separator',
        'reset',
        ...this.grid.pluginHost.columnMenuItems,
      ]
    );
  }


  protected normalizeColumn(
    list: readonly (ContextMenuItem | string)[],
    col: string,
  ): ContextMenuItem[] {
    return list.flatMap((it) => {
      const item =
        typeof it === 'string' ? this.columnBuiltIn(it, col) : { ...it };
      if (!item) {
        devWarn(
          'war-tree-grid',
          `unknown column menu item "${typeof it === 'string' ? it : it.id}"`,
          true,
        );
        return [];
      }
      if (item.subMenu) item.subMenu = this.normalizeColumn(item.subMenu, col);
      return [item];
    });
  }
}
