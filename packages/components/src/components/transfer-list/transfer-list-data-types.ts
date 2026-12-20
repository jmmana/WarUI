import type { TransferKey } from './transfer-model.js';
import type { TransferSnapshot } from './transfer-state.js';
import type { TransferSearchOptions } from './transfer-search.js';
import type { WarTransferListTemplateResult, TransferDirection, TransferBeforeDetail } from './transfer-list-api-types.js';
import type { WarTransferList } from './war-transfer-list.js';

export type TransferSelection = Record<string, TransferKey[]>;
export interface TransferViewState {
  query: string;
  options: Partial<TransferSearchOptions>;
  chips: Record<string, unknown[]>;
  sort?: { field?: string; direction: 'asc' | 'desc' };
}
export interface TransferValidity {
  valueMissing: boolean;
  rangeUnderflow: boolean;
  rangeOverflow: boolean;
  customError: boolean;
  validatorError: boolean;
  valid: boolean;
}
export interface TransferValidatorContext {
  value: unknown;
  keys: TransferSnapshot;
  count: number;
  name: string;
}
export type TransferValidatorResult =
  string | null | undefined | false | { message: string; type?: string };
export type TransferValidator = (
  ctx: TransferValidatorContext,
) => TransferValidatorResult;
export type TransferAsyncValidator = (
  ctx: TransferValidatorContext,
) => TransferValidatorResult | Promise<TransferValidatorResult>;
export interface TransferFilterState {
  version: 1;
  [side: string]: TransferViewState | 1;
}
export interface TransferDropContext {
  items: TransferKey[];
  from: string;
  to: string;
  index: number;
}
export type TransferDropVerdict =
  boolean | { allowed: boolean; reason?: string };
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
  headerTemplate?: (column: TransferColumn) => WarTransferListTemplateResult | string;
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


export type TransferBeforeHook = (
  detail: TransferBeforeDetail,
) => boolean | TransferKey[] | void | Promise<boolean | TransferKey[] | void>;
