import type { PivotGridHost } from './pivot-grid-host.js';
import type { WarPivotGridMemberAxis } from './pivot-grid-state-types.js';
import { defaultMenuItems } from './pivot-interact.js';
import type { WarPivotGridCellTarget, WarPivotGridMenuItem } from './pivot-interact.js';

/** Executes openLevelMenu for WarPivotGrid. */
export function openLevelMenu(host: PivotGridHost, e: Event, axis: WarPivotGridMemberAxis, level: number,): void {
  if (!host.headerContextMenu) return;
  e.preventDefault();
  host.levelMenu = { axis, level };
}

/** Executes openCellMenu for WarPivotGrid. */
export function openCellMenu(host: PivotGridHost, row: number, col: number): boolean {
  return host.a11yCtl.openMenuAt(row, col);
}

/** Executes openContextMenu for WarPivotGrid. */
export function openContextMenu(host: PivotGridHost, target: WarPivotGridCellTarget, x = 0, y = 0): void {
  const o = host.contextMenu;
  if (!o?.enabled) return;
  const defaults = o.defaultItems === false ? [] : defaultMenuItems(target);
  const base = [...defaults, ...(o.items ?? [])];
  const items = o.itemFactory ? o.itemFactory(target, base) : base;
  const detail = { target, items };
  if (!host.emit('context-menu-opening', detail, { cancelable: true }))
    return;
  host.menu = { target, items: detail.items, x, y, open: [] };
  host.requestUpdate();
}

/** Executes closeContextMenu for WarPivotGrid. */
export function closeContextMenu(host: PivotGridHost): void {
  if (!host.menu) return;
  host.menu = undefined;
  host.requestUpdate();
}

/** Executes pickMenuItem for WarPivotGrid. */
export function handlePickMenuItem(host: PivotGridHost, item: WarPivotGridMenuItem): void {
  const m = host.menu;
  if (!m) return;
  const t = m.target;
  host.emit('context-menu-item-click', { item: item.id, target: t });
  const axis: WarPivotGridMemberAxis =
    t.area === 'columnHeader' ? 'columns' : 'rows';
  const path = axis === 'rows' ? t.rowPath : t.colPath;
  switch (item.id) {
    case 'copy':
      void host.copySelection();
      break;
    case 'drill-through':
      void host.drillThrough(t);
      break;
    case 'expand':
      host.expandMember(axis, path);
      break;
    case 'collapse':
      host.collapseMember(axis, path);
      break;
    case 'expand-all':
      host.expandAll();
      break;
    case 'collapse-all':
      host.collapseAll();
      break;
    case 'select':
      host.selectMember(axis, path);
      break;
    default:
      item.onClick?.({
        target: t,
        selection: host.getSelectedRanges(),
        grid: host,
      });
  }
  host.closeContextMenu();
}

/** Executes headerMenu for WarPivotGrid. */
export function handleHeaderMenu(host: PivotGridHost, e: Event, id: string | undefined, axis?: WarPivotGridMemberAxis, level?: number,): void {
  if (host.allowValueFieldConfig && id) {
    e.preventDefault();
    host.openValueFieldDialog(id, e.currentTarget as Element);
    return;
  }
  if (axis !== undefined && level !== undefined)
    host.openLevelMenu(e, axis, level);
}
