import type { WarDataListGroup, WarDataListTreeNode } from './grouping.js';
import type { WarDataListItem, WarDataListKey, WarDataListPreserveState, WarDataListProvider, WarDataListRequest, WarDataListSource, WarDataListTemplateResult } from './types.js';

export type DisplayEntry =
  | { type: 'header'; group: WarDataListGroup; collapsed: boolean }
  | { type: 'row'; row: Row };

export interface WarDataListGroupHeaderContext {
  key: unknown;
  label: string;
  count: number;
  collapsed: boolean;
  level: number;
}

export interface WarDataListEditContext {
  key: WarDataListKey;
  errors: Record<string, string>;
  pending: boolean;
  isNew: boolean;
  commit: () => void;
  cancel: () => void;
  setField: (field: string, value: unknown) => void;
}

export interface WarDataListSyncChange {
  type: string;
  key?: WarDataListKey;
  keys?: WarDataListKey[];
  item?: WarDataListItem;
}

export interface Row {
  node?: WarDataListTreeNode;
  key: WarDataListKey;
  token: object;
  item: unknown;
  index: number;
  content?: WarDataListTemplateResult | string;
  checksum?: string;
  ctxKey?: string;
}

export interface Placeholder {
  __placeholder: number;
}

export interface ViewSnapshot {
  scrollTop: number;
  anchorKey?: WarDataListKey;
  anchorOffset: number;
  focusKey?: WarDataListKey;
  focusIndex: number;
  selected: WarDataListKey[];
  preserve: WarDataListPreserveState;
}

export interface RequestRun {
  source: WarDataListSource | WarDataListProvider;
  provider: boolean;
  request?: WarDataListRequest;
  controller: AbortController;
  cleanups: Set<() => void>;
  append?: boolean;
}
