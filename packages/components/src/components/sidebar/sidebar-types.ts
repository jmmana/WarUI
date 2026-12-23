import type { WarSidebarItem } from './sidebar-model.js';

export interface WarSidebarNavigateDetail {
  id: string;
  href: string | undefined;
  item: WarSidebarItem;
}

export interface WarSidebarToggleDetail {
  open: boolean;
  collapsed: boolean;
}

/** Detail of the other events; `programmatic` marks changes made from code. */
export interface WarSidebarChangeDetail {
  id: string;
  programmatic: boolean;
  expanded?: boolean;
  action?: string;
  value?: string | number;
}

export interface WarSidebarSnapshot {
  collapsed: boolean;
  open: boolean;
  closed: boolean;
  active: string;
  expanded: string[];
  visible: string[];
}

export interface UiState {
  narrow: boolean;
  peek: boolean;
  menuFor: string;
  showNotifications: boolean;
  tourStep: number;
  first: number;
  tipsOff: boolean;
  announcement: string;
}

export interface Row {
  item: WarSidebarItem;
  depth: number;
  position: number;
  size: number;
  section: string;
}

export interface Section {
  key: string;
  title: string;
  items: readonly WarSidebarItem[];
}
