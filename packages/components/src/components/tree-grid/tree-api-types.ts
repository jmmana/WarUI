import type { TreeApi } from './tree-api.js';

export interface ExpansionChangeDetail {
  nextKeys: string[];
  key: string | undefined;
  expanded: boolean | undefined;
  source: 'user' | 'api' | 'keyboard';
}

export interface SelectionChangeDetail {
  nextKeys: string[];
  added: string[];
  removed: string[];
  source: string;
}


/** A read-only view of a node. */
export interface ApiNode {
  readonly key: string;
  readonly data: unknown;
  readonly level: number;
  readonly isLeaf: boolean;
  readonly visibleIndex: number;
  readonly parentKey: string | undefined;
}


export interface EditCommitDetail {
  key: string;
  columnId: string;
  field: string | undefined;
  oldValue: unknown;
  newValue: unknown;
  source: 'user' | 'api';
}


/** A grid event as api listeners see it. */
export interface BatchOptions {
  rollbackOnError?: boolean;
  /** Milliseconds an async batch may run before it fails (default 5000). */
  timeoutMs?: number;
}

export interface BatchSummary {
  batchId: string;
  events: string[];
  rolledBack: boolean;
  error?: unknown;
}


export interface TreeGridEvent<T = unknown> {
  readonly batchId?: string;
  readonly type: string;
  readonly detail: T;
  readonly source: string;
  readonly timestamp: number;
  readonly defaultPrevented: boolean;
  preventDefault(): void;
}


export interface RowDataUpdate {
  added: number;
  updated: number;
  removed: number;
  moved: number;
  source: 'transaction' | 'setRowData';
}


/** What an onBefore* handler receives. */
export interface TreeBeforeEvent<T = unknown> {
  readonly detail: T;
  readonly defaultPrevented: boolean;
  preventDefault(): void;
  /** Defers the action until the promise settles; a rejection or false cancels. */
  waitUntil(promise: Promise<boolean | void>): void;
}


export interface TreeApiProps {
  onBeforeExpand?: (event: TreeBeforeEvent) => void;
  onBeforeCollapse?: (event: TreeBeforeEvent) => void;
  onBeforeSelect?: (event: TreeBeforeEvent) => void;
  onBeforeEditStart?: (event: TreeBeforeEvent) => void;
  onBeforeSortChange?: (event: TreeBeforeEvent) => void;
  guardTimeoutMs?: number;
  onAnyEvent?: (event: TreeGridEvent) => void;
  onBatchEnd?: (summary: BatchSummary) => void;
  onBeforeEditCommitGuard?: (event: TreeBeforeEvent) => void;
  middleware?: readonly import('./tree-middleware.js').Middleware[];
  actionUndo?: boolean | { limit?: number };
  onRowDataUpdated?: (summary: RowDataUpdate) => void;
  onEditStart?: (detail: EditCommitDetail) => void;
  onEditCommit?: (detail: EditCommitDetail) => void;
  onEditCancel?: (detail: EditCommitDetail) => void;
  editSwitchBehavior?: 'commit' | 'cancel';
  onReady?: (api: TreeApi) => void;
  onScrollChange?: (position: { top: number; left: number }) => void;
  apiRef?: { current: TreeApi | null };
  defaultExpandedKeys?: readonly string[];
  defaultSelectedKeys?: readonly string[];
  defaultSortModel?: readonly unknown[];
  defaultFocusedKey?: string;
  getRowKey?: (row: unknown) => unknown;
  selectionCascade?: boolean;
  expandedKeys?: readonly string[];
  selectedKeys?: readonly string[];
  onExpandedChange?: (detail: ExpansionChangeDetail) => void;
  /** Alias of onExpandedChange, named like the expandedKeys it reports. */
  onExpandedKeysChange?: (detail: ExpansionChangeDetail) => void;
  /** Called with the next sort model after every sort change, controlled or not. */
  onSortModelChange?: (detail: {
    sortModel: readonly unknown[];
    previous: readonly unknown[];
    source: 'user' | 'api';
    controlled?: boolean;
  }) => void;
  onSelectionChange?: (detail: SelectionChangeDetail) => void;
}
