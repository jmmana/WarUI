import type { TreeColumnType, TreeColumnDef } from './tree-columns.js';

/** Properties the column controller adds to the element. */
export interface TreeColumnProps {
  columnTypes?: Record<string, TreeColumnType>;
  defaultColumnWidth?: number;
  resizeMode?: 'shift' | 'expand';
  resizable?: boolean;
  reorderable?: boolean;
  maxPinnedWidth?: number;
  pinnedShadow?: boolean;
  responsive?: boolean;
  layoutWidth?: number;
  layoutDirection?: 'ltr' | 'rtl';
  autoSizeOnLoad?: boolean;
  autoSizeStrategy?: 'all' | 'visible' | 'sample';
  autoSizeSampleSize?: number;
  includeHeaderInAutoSize?: boolean;
  measureText?: (text: string, column: TreeColumnDef) => number;
  showFooter?: boolean;
  footerAggregateScope?: 'all' | 'visible' | 'leaves';
  headerRowHeight?: number | 'auto';
  rowHeightMode?: 'fixed' | 'auto' | 'callback';
  getRowHeight?: (context: {
    row: unknown;
    level: number;
    index: number;
  }) => unknown;
  estimatedRowHeight?: number;
  minRowHeight?: number;
  maxRowHeight?: number;
  density?: string;
  columnChooser?: { searchable?: boolean; position?: 'left' | 'right' };
  stateVersion?: number;
  onStateMigrate?: (state: unknown, from: number) => never;
  showTreeLines?: boolean;
  cellOverflow?: 'clip' | 'ellipsis';
  getColSpan?: (context: { row: unknown; column: TreeColumnDef }) => number;
  spanAcrossPinned?: boolean;
  locale?: string;
}


export const SORT_GUARD =
  'a, button, input, select, textarea, label, [contenteditable], [data-interactive]';
