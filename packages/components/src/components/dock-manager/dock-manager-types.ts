export type WarDockTabPosition = 'top' | 'bottom' | 'left' | 'right';

export type WarDockTabSizing = 'auto' | 'fixed' | 'equal' | 'shrink';

export type WarDockOverflow = 'scroll' | 'menu' | 'wrap';

export interface WarDockTabContext {
  groupId: string;
  active: boolean;
  index: number;
}

export interface DragState {
  paneId: string;
  groupId: string;
}
