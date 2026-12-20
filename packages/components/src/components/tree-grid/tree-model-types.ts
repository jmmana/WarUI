import { TreeNode } from './tree-node.js';

/**
 * Data model of war-tree-grid (A01 binding, A02 expansion). Pure TypeScript:
 * it knows nothing about the DOM. The element gives it a `host` to emit
 * events and warnings, and reads `rows()` to render.
 */

export type TreeKey = string;

export type TreeDataMode = 'nested' | 'flat' | 'path' | 'auto';

export type TreeLoadState = 'idle' | 'loading' | 'loaded' | 'error';

export type TreeExpandSource =
  'pointer' | 'keyboard' | 'api' | 'init' | 'reveal' | 'filter' | 'search';

export type Rec = Record<string, unknown>;

export interface TreeLoadResult {
  readonly rows: readonly unknown[];
  readonly nextCursor?: unknown;
  readonly totalCount?: number;
}

export interface TreeLoadContext {
  readonly signal: AbortSignal;
  readonly cursor?: unknown;
  readonly pageSize?: number;
}

export interface TreeRetryPolicy {
  readonly count?: number;
  readonly backoff?: 'exponential' | 'fixed';
  readonly baseMs?: number;
  readonly maxMs?: number;
  readonly isRetryable?: (error: unknown) => boolean;
}

export interface TreeServerRequest {
  readonly parentRoute: readonly string[];
  readonly sortModel: readonly unknown[];
  readonly filterModel: unknown;
  readonly startRow: number;
  readonly endRow: number;
}

export interface TreeOptions {
  dataMode?: TreeDataMode;
  childrenField?: string;
  getChildren?: (row: unknown) => Iterable<unknown> | null | undefined;
  maxChildren?: number;
  hasChildren?: (row: unknown) => unknown;
  hasChildrenField?: string;
  isLeaf?: (row: unknown, level: number) => boolean;
  emptyChildrenAsLeaf?: boolean;
  idField?: string;
  parentIdField?: string;
  rootParentValue?: unknown;
  siblingOrder?: 'source' | 'idAscending';
  idNormalization?: 'string' | 'none';
  pathField?: string;
  pathSeparator?: string;
  getDataPath?: (row: unknown) => string | readonly string[];
  fillerRowFactory?: (segments: readonly string[], path: string) => unknown;
  caseSensitivePaths?: boolean;
  getRowId?: (row: unknown, parent: TreeNode | undefined) => unknown;
  immutableData?: boolean;
  orphanPolicy?: 'root' | 'group' | 'drop' | 'throw';
  cyclePolicy?: 'break' | 'throw' | 'drop';
  orphanGroupLabel?: string;
  defaultExpandDepth?: number;
  expandedField?: string;
  initialExpandedRowIds?: readonly string[];
  autoLoadOnDefaultExpand?: boolean;
  emitPerRowEvents?: boolean;
  persistedExpanded?: readonly string[];
  preserveExpansionOnReload?: boolean;
  expansionReconcile?: 'byId' | 'identity';
  canMove?: (node: TreeNode, newParent: TreeNode | undefined) => boolean;
  loadChildren?: (
    node: TreeNode,
    context: TreeLoadContext,
  ) => Promise<readonly unknown[] | TreeLoadResult>;
  childLoadRetry?: TreeRetryPolicy;
  childCachePolicy?: 'keep' | 'ttl';
  childCacheTtlMs?: number;
  maxCachedNodes?: number;
  abortOnCollapse?: boolean;
  childPageSize?: number;
  childCountField?: string;
  loadChildrenRange?: (
    node: TreeNode,
    start: number,
    end: number,
  ) => Promise<readonly unknown[]>;
  rangeLoadDebounceMs?: number;
  rangeBuffer?: number;
  rowModel?: 'client' | 'server';
  serverDataSource?: {
    getRows(request: TreeServerRequest): Promise<{
      rows: readonly unknown[];
      lastRow?: number;
    }>;
  };
  asyncTransactionWaitMillis?: number;
  restoreLazyExpansion?: boolean;
  maxRestoreDepth?: number;
  resolveAncestorPath?: (id: string) => Promise<readonly string[]>;
}

export interface TreeHost {
  emit(name: string, detail: unknown, cancelable?: boolean): boolean;
  warn(message: string): void;
  changed(): void;
}

export interface NodeState {
  id: TreeKey;
  row: unknown;
  parent: TreeNode | undefined;
  children: TreeNode[];
  filler: boolean;
  loadState: TreeLoadState;
  loadedAt: number;
  error: unknown;
  version: number;
  leafHint: boolean | undefined;
  hasArray: boolean;
  nextCursor: unknown;
  total: number | undefined;
  attempts: number;
  synthetic: boolean;
  loader: { token: number; abort: AbortController } | undefined;
  /** Known child count and the rows loaded so far (range loading). */
  rangeTotal: number | undefined;
  slots: (TreeNode | undefined)[] | undefined;
}

export interface TreeRow {
  readonly kind:
    'node' | 'loading' | 'error' | 'empty' | 'loadMore' | 'placeholder';
  readonly node: TreeNode;
  /** 1-based, like aria-level. */
  readonly level: number;
  readonly posinset: number;
  readonly setsize: number;
  readonly key: string;
}

export interface TreeBindResult {
  count: number;
  maxDepth: number;
}

export interface TreeTransaction {
  add?: readonly unknown[];
  addIndex?: number;
  update?: readonly unknown[];
  remove?: readonly unknown[];
  move?: readonly { id: string; newParentId?: string | null; index?: number }[];
  parentId?: string | null;
}

export interface TreeTransactionResult {
  added: TreeNode[];
  updated: TreeNode[];
  removed: TreeNode[];
  moved: TreeNode[];
  notFound: string[];
  rejected: { id: string; reason: 'cycle' | 'vetoed' | 'notFound' }[];
}

/** Creates or reuses the node for a row while a bind runs. */
export type MakeNode = (
  id: string,
  row: unknown,
  parent: TreeNode | undefined,
) => TreeNode;

/** Working state of a path-mode bind. */
export interface PathContext {
  make: MakeNode;
  sep: string;
  sensitive: boolean;
  out: TreeNode[];
  byKey: Map<string, TreeNode>;
}

/** Working state shared by the node factory while a bind runs. */
export interface BindContext {
  old: Map<TreeKey, TreeNode>;
  fresh: Map<TreeKey, TreeNode>;
  changed: { node: TreeNode; previous: unknown }[];
  issues: {
    orphans: string[];
    cycles: string[][];
    duplicates: string[];
  };
}
