import type { TemplateResult } from 'lit';

export type WarDataListTemplateResult = TemplateResult;
export type WarDataListItem = unknown;
export type WarDataListKey = string | number;
export type WarDataListAccessor =
  string | ((item: WarDataListItem, index: number) => unknown);
export type WarDataListItemTemplate = (
  item: WarDataListItem,
  index: number,
) => WarDataListTemplateResult | string;
export type WarDataListState =
  'idle' | 'loading' | 'ready' | 'error' | 'complete';
export type WarDataListTrackingMode = 'immutable' | 'mutable';
export type WarDataListCancelPolicy = 'latest' | 'none';
export type WarDataListDiffStrategy = 'reference' | 'shallow';
export type WarDataListErrorTemplate = (
  error: unknown,
  retry: () => void,
) => WarDataListTemplateResult | string;
export interface WarDataListDiff {
  inserted: WarDataListKey[];
  updated: WarDataListKey[];
  removed: WarDataListKey[];
  moved: { key: WarDataListKey; from: number; to: number }[];
}
export interface WarDataListRequest {
  start: number;
  count: number;
  sort: unknown;
  filter: unknown;
  signal: AbortSignal;
  cursor: unknown;
}
export interface WarDataListResponse {
  items: WarDataListItem[];
  total?: number;
  nextCursor?: unknown;
  hasMore?: boolean;
}
export type WarDataListProvider =
  | ((
      request: WarDataListRequest,
    ) => WarDataListResponse | Promise<WarDataListResponse>)
  | {
      getData(
        request: WarDataListRequest,
      ): WarDataListResponse | Promise<WarDataListResponse>;
    };
export interface WarDataListPatch {
  type: 'add' | 'update' | 'remove' | 'move';
  key: WarDataListKey;
  item?: WarDataListItem;
  index?: number;
  changes?: Record<string, unknown>;
}
export interface WarDataListObserver {
  next(value: WarDataListItem[]): void;
  error(error: unknown): void;
  complete(): void;
}
export interface WarDataListObservable {
  subscribe(
    observer: WarDataListObserver,
  ): (() => void) | { unsubscribe(): void } | void;
}
export type WarDataListSource =
  | Promise<WarDataListItem[]>
  | ((
      request: WarDataListRequest,
    ) => WarDataListItem[] | Promise<WarDataListItem[]>)
  | WarDataListObservable
  | AsyncIterable<WarDataListItem[]>;
export interface WarDataListRetryPolicy {
  maxAttempts: number;
  baseDelay?: number;
  maxDelay?: number;
  jitter?: number;
  retryOn?: (error: unknown) => boolean;
  waitForOnline?: boolean;
}
export type WarDataListMode = 'client' | 'server' | 'auto';
export type WarDataListClientSort = (
  items: WarDataListItem[],
  sort: unknown,
) => WarDataListItem[];
export type WarDataListClientFilter = (
  items: WarDataListItem[],
  filter: unknown,
) => WarDataListItem[];
export type WarDataListLoadMode = 'none' | 'scroll' | 'button';
