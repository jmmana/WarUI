import type { WarPivotGridArea, WarPivotGridLayoutState } from './pivot-layout.js';
import type { WarPivotGridA11yExtended } from './pivot-a11.js';

export interface WarPivotGridFieldListOptions {
  enabled?: boolean;
  mode?: 'docked' | 'dialog';
  position?: 'start' | 'end';
  visible?: boolean;
  allowDragDrop?: boolean;
  search?: {
    enabled?: boolean;
    mode?: 'contains' | 'startsWith';
    debounceMs?: number;
    matchDataField?: boolean;
  };
  folderSeparator?: string;
  expandFoldersByDefault?: boolean;
  sortFields?: 'none' | 'asc';
  allowCaptionEdit?: boolean;
  updateMode?: 'immediate' | 'deferred';
  showUpdateModeToggle?: boolean;
  keyboardMoveMode?: 'menu' | 'grab' | 'both';
  shortcuts?: { menu?: string; grab?: string; describe?: string };
  areaLimits?: Partial<Record<WarPivotGridArea, number>>;
  allowDuplicateValueFields?: boolean;
  summaryTypes?: readonly string[];
  layout?: 'stacked' | 'sideBySide' | 'treeOnly' | 'zonesOnly';
  zoneGrid?: '2x2' | '1x4';
  width?: number;
  resizable?: boolean;
  virtualization?: boolean;
  itemHeight?: number;
  viewportHeight?: number;
  lazyFolders?: boolean;
  fieldsProvider?: (
    folderPath: string,
  ) => Promise<{ name: string; caption?: string; displayFolder?: string }[]>;
  filterPopup?: {
    search?: boolean;
    searchMode?: 'contains' | 'startsWith';
    searchDebounceMs?: number;
    /** Keep the existing selection when a search result is confirmed. */
    addToSelection?: boolean;
    virtualize?: boolean;
  };
}


export interface WarPivotGridGroupingBarOptions {
  enabled?: boolean;
  areas?: readonly WarPivotGridArea[];
  showSortIndicator?: boolean;
  showFilterButton?: boolean;
  allowDragDrop?: boolean;
  acceptExternalDrops?: boolean;
}


export interface WarPivotGridLayoutPreset {
  name: string;
  layout: Partial<WarPivotGridLayoutState>;
  isDefault?: boolean;
}


export interface WarPivotGridLayoutHistoryOptions {
  enabled?: boolean;
  limit?: number;
}


export interface WarPivotGridPersistenceAdapter {
  load(key: string): unknown;
  save(key: string, value: unknown): unknown;
  clear(key: string): unknown;
}


export interface WarPivotGridLayoutPersistenceOptions {
  enabled?: boolean;
  key?: string;
  adapter?: WarPivotGridPersistenceAdapter;
  include?: readonly WarPivotGridArea[];
  debounceMs?: number;
  migrate?: (stored: unknown) => WarPivotGridLayoutState | undefined;
}


export interface WarPivotGridA11yOptions extends WarPivotGridA11yExtended {
  announceLayoutChanges?: 'off' | 'brief' | 'verbose';
  describeLayoutShortcut?: string;
}


export type WarPivotGridMessages = Readonly<Record<string, string>>;


export interface WarPivotGridFieldFilter {
  type: 'include' | 'exclude';
  values: unknown[];
}
