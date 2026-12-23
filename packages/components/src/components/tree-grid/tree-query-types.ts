import type { TreeColumnDef } from './tree-columns.js';
import type { TreeNode } from './tree-model.js';

// ---------------------------------------------------------------- types

export type TreeSortDirection = 'asc' | 'desc';

export type TreeSortState = TreeSortDirection | 'none';

export interface TreeSortItem {
  colId: string;
  sort: TreeSortDirection;
}

export interface TreeComparatorContext {
  readonly direction: TreeSortDirection;
  readonly column: TreeColumnDef;
  readonly colId: string;
}

export type TreeComparator = (
  a: unknown,
  b: unknown,
  nodeA: TreeNode,
  nodeB: TreeNode,
  context: TreeComparatorContext,
) => number;

export interface TreeFilterCondition {
  operator: string;
  value?: unknown;
  valueTo?: unknown;
}

export interface TreeColumnFilter {
  conditions: TreeFilterCondition[];
  join?: 'AND' | 'OR';
  custom?: unknown;
}

export interface TreeFilterModel {
  version: number;
  columns: Record<string, TreeColumnFilter>;
  quickSearch?: string;
}

export interface TreeFilterDefinition {
  predicate(
    value: unknown,
    row: unknown,
    node: TreeNode,
    model: unknown,
  ): boolean;
  isActive?(model: unknown): boolean;
  getModel?(): unknown;
  setModel?(model: unknown): void;
  ui?(context: { model: unknown; setModel(model: unknown): void }): unknown;
}

export type TreeFilterMode = 'ancestors' | 'descendants' | 'leaves';

export type TreeRowFilterState = 'match' | 'inherited' | 'context' | 'none';

export interface TreeMatchCount {
  matches: number;
  context: number;
  inherited: number;
  visibleRows: number;
  groups: number;
}

export interface TreeServerRequest {
  requestId: number;
  parentId: string | null;
  sortModel: readonly TreeSortItem[];
  filterModel: TreeFilterModel;
  quickSearch: string;
  filterMode: TreeFilterMode;
  range: { start: number; end: number };
  signal: AbortSignal;
}

export interface TreeServerResponse {
  rows: readonly unknown[];
  total?: number;
  matchCount?: number;
  ancestorPaths?: readonly (readonly string[])[];
}

export interface TreeQueryProps {
  sortable?: boolean;
  sortCycle?: string | readonly TreeSortState[];
  multiSort?: boolean;
  multiSortKey?: 'shift' | 'ctrl' | 'always';
  maxSortColumns?: number;
  collator?: string | Intl.CollatorOptions | Intl.Collator;
  collatorOptions?: Intl.CollatorOptions;
  sortCollation?: 'locale' | 'binary';
  sortNulls?: 'first' | 'last' | 'natural';
  sortGroup?: (node: TreeNode) => number;
  controlledSort?: boolean;
  filterRow?: boolean;
  filterDebounceMs?: number;
  defaultFilterOperator?: string;
  filterMode?: TreeFilterMode;
  pruneEmptyParents?: boolean;
  contextRowClass?: string;
  isContextRow?: (id: string) => boolean;
  filterExpandMode?: 'expand-to-matches' | 'keep-current' | 'expand-all';
  restoreExpansionOnClear?: boolean;
  quickSearch?: string;
  quickSearchColumns?: readonly string[];
  quickSearchBehavior?: 'filter' | 'highlight-only';
  caseSensitive?: boolean;
  diacriticSensitive?: boolean;
  highlightClass?: string;
  searchBox?: boolean;
  wrapSearch?: boolean;
  searchReveal?: boolean;
  externalFilter?: (row: unknown, node: TreeNode) => boolean;
  columnMenu?: boolean | import('./tree-menu.js').ColumnMenuConfig;
  filterApplyMode?: 'instant' | 'apply';
  showFilterIndicator?: boolean;
  announceMatches?: boolean;
  matchCountFormatter?: (count: {
    matches: number;
    visibleRows: number;
    groups: number;
  }) => string;
  emptyFilterTemplate?: (context: { clear(): void }) => unknown;
  liveRegionPoliteness?: 'polite' | 'assertive';
  showFilteredCounts?: boolean | 'always';
  countScope?: 'children' | 'leaves';
  countFormatter?: (count: { matched: number; total: number }) => string;
  operationsMode?: 'client' | 'server';
  workerProcessing?: boolean;
  incrementalFilter?: boolean;
}

export interface TreeQueryColumn {
  sortable?: boolean;
  sortCycle?: string | readonly TreeSortState[];
  sortNulls?: 'first' | 'last' | 'natural';
  filterable?: boolean;
  filterOperators?: readonly string[];
  filterType?: 'text' | 'number' | 'date' | 'boolean' | 'enum';
  filterValues?: readonly string[];
  filter?: string | TreeFilterDefinition;
  menuTabs?: readonly ('filter' | 'set')[];
}

export interface TreeView {
  /** Visible node ids, or undefined when no filter is active. */
  visible: Set<string> | undefined;
  state: Map<string, TreeRowFilterState>;
  direct: Set<string>;
  sub: Map<string, number>;
  matches: number;
  context: number;
  inherited: number;
  evals: number;
}

export interface Draft {
  operator?: string;
  value?: string;
  valueTo?: string;
  join?: 'AND' | 'OR';
  operator2?: string;
  value2?: string;
  invalid?: boolean;
}

export interface Criteria {
  info?: Map<string, { type: string; get(row: unknown): unknown }>;
  columns: Record<string, TreeColumnFilter>;
  ids: string[];
  defs: Map<string, TreeFilterDefinition>;
  search: string;
  searchFilter: boolean;
  external: ((row: unknown, node: TreeNode) => boolean) | undefined;
  active: boolean;
}
