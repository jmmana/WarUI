import type { TreeNode } from './tree-model.js';

export type TreeCheckState = 'checked' | 'unchecked' | 'indeterminate';

export type TreeSelectionSource =
  | 'click'
  | 'keyboard'
  | 'checkbox'
  | 'header'
  | 'api'
  | 'cascade'
  | 'filter-reconcile'
  | 'data-refresh'
  | 'restore'
  | 'mode';

export interface TreeCellRef {
  rowKey: string;
  columnId: string;
}

export interface TreeCellRange {
  start: TreeCellRef;
  end: TreeCellRef;
}

export interface TreeSelectOptions {
  cascade?: boolean;
  source?: TreeSelectionSource;
  force?: boolean;
  emit?: boolean;
  expandToReveal?: boolean;
  scrollIntoView?: boolean;
}

export interface TreeSelectionResult {
  changed: boolean;
  unknown: string[];
  skipped: string[];
}


export interface TreeSelectionProps {
  selectionMode?: 'none' | 'single' | 'multiple';
  allowDeselectOnClick?: boolean;
  selectedRowKeys?: readonly string[];
  clickBehavior?: 'replace' | 'toggle';
  rangeIncludesCollapsed?: boolean;
  keyboardSelection?: boolean;
  selectOnFocus?: boolean;
  checkboxSelection?: boolean;
  checkboxColumnPosition?: 'first' | 'afterTree';
  checkboxOnly?: boolean;
  cascadeMode?: 'cascade' | 'independent';
  cascadeDirection?: 'both' | 'down' | 'up';
  selectAllCheckbox?: boolean;
  selectAllScope?: 'all' | 'filtered' | 'currentPage';
  isRowSelectable?: (node: TreeNode) => boolean;
  rowSelectableField?: string;
  disabledSelectionReason?: (node: TreeNode) => string;
  selectionUnit?: 'row' | 'cell' | 'range';
  cellSelectionMode?: 'single' | 'multiple';
  multiRange?: boolean;
  maxSelection?: number;
  beforeSelectionChange?: (detail: unknown) => boolean | Promise<boolean>;
  selectionFilterPolicy?: 'keep' | 'keepButExcludeFromActions' | 'clearHidden';
  parentStateFromVisible?: boolean;
  selectionRemovedRowPolicy?: 'drop' | 'retain';
  pagination?: boolean;
  pageSize?: number;
  page?: number;
  selectionSummary?: boolean;
  summaryColumns?: readonly string[];
  summaryAggregates?: readonly ('count' | 'sum' | 'avg' | 'min' | 'max')[];
  summaryCountMode?: 'leaves' | 'all' | 'topmost';
  selectedDescendantIndicator?: 'badge' | 'dot' | 'none';
  showSelectedOnly?: boolean;
  announceSelection?: boolean | 'summary' | 'verbose';
  announceProgrammatic?: boolean;
  selectionMessages?: Partial<
    Record<'checked' | 'unchecked' | 'indeterminate' | 'summary', string>
  >;
  announcementDebounceMs?: number;
  ariaLabelSelectionColumn?: string;
}


export interface Snap {
  inc: Set<string>;
  exc: Set<string>;
  all: boolean;
}
