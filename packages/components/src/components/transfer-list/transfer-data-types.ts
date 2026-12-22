import type { WarTransferList } from './war-transfer-list.js';

import { type TransferKey } from './transfer-model.js';

import {
  type WarTransferListTemplateResult,
  type TransferDirection,
  type TransferViewState,
} from './transfer-types.js';

export interface DragState {
  side: string;
  keys: TransferKey[];
  label: string;
  x: number;
  y: number;
  pointerType: string;
  active: boolean;
  timer?: ReturnType<typeof setTimeout>;
  type: unknown;
}
export interface DragOver {
  host: WarTransferList;
  side: string;
  index: number;
  row: number;
  before: boolean;
  allowed: boolean;
  reason?: string;
}
export interface SharedDrag {
  group: string;
  keys: TransferKey[];
  items: unknown[];
  origin: WarTransferList;
  type: unknown;
}
export interface TransferColumn {
  field: string;
  title?: string;
  width?: string;
  align?: 'start' | 'center' | 'end';
  format?: (value: unknown, item: unknown) => string;
  cellTemplate?: (ctx: {
    value: unknown;
    item: unknown;
  }) => WarTransferListTemplateResult | string;
  headerTemplate?: (
    column: TransferColumn,
  ) => WarTransferListTemplateResult | string;
}
export interface TransferWorkerLike {
  postMessage(message: { id: number; query: string; labels: string[] }): void;
  terminate?(): void;
  onmessage:
    ((event: { data: { id: number; matches: number[] } }) => void) | null;
  onerror: ((event: unknown) => void) | null;
}
export interface TransferLoadRequest {
  signal: AbortSignal;
  offset: number;
  limit: number;
  page: number;
  filter: string;
  requestId: number;
}
export type TransferDataSource = (
  req: TransferLoadRequest,
) => Promise<
  | readonly unknown[]
  | { items: readonly unknown[]; total?: number; hasMore?: boolean }
>;
export interface TransferChip {
  field: string;
  label?: string;
  values: ReadonlyArray<unknown>;
  multiple?: boolean;
}
export interface TransferSortField {
  field: string;
  label?: string;
  type?: 'string' | 'number' | 'date' | 'natural';
}
export interface TransferProviderQuery {
  query: string;
  chips: Record<string, unknown[]>;
  sort: TransferViewState['sort'];
  offset: number;
  limit: number;
  signal: AbortSignal;
}
export type TransferProvider = (
  list: string,
  query: TransferProviderQuery,
) => Promise<{ items: readonly unknown[]; total?: number }>;
export interface TransferFilterContext {
  list: string;
  normalizedQuery: string;
  terms: string[];
  locale: string | undefined;
  fields: unknown;
}
export type Buckets = Record<string, TransferKey[]>;
export type Move = TransferDirection | { from: string; to: string };
