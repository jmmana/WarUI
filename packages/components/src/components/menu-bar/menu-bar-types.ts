import type { WarContextMenuItem } from '../context-menu/war-context-menu.js';

export interface WarMenuBarItem extends WarContextMenuItem {
  /** Letter that opens or runs the item with Alt. */
  accessKey?: string;
  /** Higher values stay in the bar longer when space runs out. */
  priority?: number;
  /** Columns of a wide panel under this top-level item. */
  columns?: number;
  /** Roles allowed to see the item; empty means everyone. */
  roles?: readonly string[];
  children?: readonly WarMenuBarItem[];
}

export interface WarMenuBarCommand {
  id: string;
  label: string;
  path: string;
  shortcut: string;
  disabled: boolean;
}

export interface WarMenuBarState {
  open: string;
  focused: string;
  visible: string[];
  overflow: string[];
  collapsed: boolean;
  current: string;
}
