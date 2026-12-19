import type { WarTreeGrid } from './war-tree-grid.js';

export interface ContextMenuItem {
  id: string;
  label?: string;
  icon?: string;
  shortcut?: string;
  disabled?: boolean;
  separator?: boolean;
  subMenu?: readonly (ContextMenuItem | string)[];
  /** Id of a registered command; label, shortcut and enabled state come from it. */
  command?: string;
  action?: (context: ContextMenuContext) => void | Promise<void>;
}


export interface ContextMenuContext {
  node: unknown;
  key: string;
  columnId: string;
  nodes: readonly string[];
  selection: readonly string[];
  api: WarTreeGrid['api'];
}


export interface ContextMenuConfig {
  items?: readonly (ContextMenuItem | string)[];
  builtIn?: boolean;
  loadingText?: string;
  longPressMs?: number;
}


export const TREE_MENU_BUILTINS = [
  'expandSubtree',
  'collapseSubtree',
  'copy',
  'exportNode',
  'separator',
] as const;


export interface ColumnMenuContext {
  columnId: string;
  header: string;
  api: WarTreeGrid['api'];
}


export const TREE_COLUMN_MENU_BUILTINS = [
  'sortAsc',
  'sortDesc',
  'clearSort',
  'pinLeft',
  'pinRight',
  'unpin',
  'autoSize',
  'hide',
  'filter',
  'chooseColumns',
  'reset',
] as const;


export interface ColumnMenuConfig {
  items?: readonly (ContextMenuItem | string)[];
  allowHideTree?: boolean;
}


export interface TreeMenuProps {
  getColumnMenuItems?: (
    context: ColumnMenuContext,
  ) =>
    | readonly (ContextMenuItem | string)[]
    | Promise<readonly (ContextMenuItem | string)[]>;
  onColumnMenuOpen?: (
    context: ColumnMenuContext & { items: readonly ContextMenuItem[] },
  ) => void;
  contextMenu?: boolean | ContextMenuConfig;
  getContextMenuItems?: (
    context: ContextMenuContext,
  ) =>
    | readonly (ContextMenuItem | string)[]
    | Promise<readonly (ContextMenuItem | string)[]>;
  onContextMenuOpen?: (
    context: ContextMenuContext & { items: readonly ContextMenuItem[] },
  ) => void;
  suppressBrowserContextMenu?: boolean;
}


export interface OpenMenu {
  key: string;
  columnId: string;
  x: number;
  y: number;
  nodes: string[];
  items: ContextMenuItem[];
  loading: boolean;
  error?: string;
  active: number[];
  column?: boolean;
  returnTo?: HTMLElement;
}
