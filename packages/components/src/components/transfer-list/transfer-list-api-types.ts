import type { TemplateResult } from 'lit';
import type { TransferKey, TransferSkipped } from './transfer-model.js';
import type { WarTransferList } from './war-transfer-list.js';

export type WarTransferListTemplateResult = TemplateResult;
export type WarTransferListAnnouncements = Record<
  string,
  string | ((vars: Record<string, string | number>) => string)
>;

export type TransferSide = string;
export type TransferTrigger =
  'button' | 'doubleClick' | 'keyboard' | 'api' | 'remove' | 'reset' | 'prune';
export type TransferDirection = 'toTarget' | 'toSource';
export interface TransferBucket {
  id: string;
  title?: string;
  allowDuplicates?: boolean;
}
export interface TransferChangeDetail {
  value: unknown;
  previousValue: unknown;
  direction: TransferDirection | undefined;
  from: string;
  to: string;
  movedKeys: TransferKey[];
  movedItems: unknown[];
  skippedKeys: TransferSkipped[];
  targetKeys: TransferKey[];
  trigger: TransferTrigger;
}
export interface TransferBeforeDetail {
  direction: TransferDirection | undefined;
  from: string;
  to: string;
  keys: TransferKey[];
  source: TransferTrigger;
  action: string;
}
export type TransferResult = TransferChangeDetail & {
  cancelled: boolean;
  reason?: string;
  skipped?: TransferSkipped[];
};
export const TRANSFER_API_VERSION = '1.0.0';
export const TRANSFER_TEST_ID_PARTS = [
  'root',
  'pane-source',
  'pane-target',
  'list-source',
  'list-target',
  'search-source',
  'search-target',
  'select-all-source',
  'select-all-target',
  'button-moveToTarget',
  'button-moveToSource',
  'button-moveAllToTarget',
  'button-moveAllToSource',
  'live',
] as const;
export type TransferTestIdPart = (typeof TRANSFER_TEST_ID_PARTS)[number];
export const TRANSFER_WARNING_CODES: Readonly<Record<string, string>> = {
  'WTL-W001': 'A transfer was attempted against the configured direction.',
  'WTL-W002': 'A classNames key does not match a documented part.',
  'WTL-W003': 'The API was used after the element was destroyed.',
  'WTL-W004': 'A middleware stage did not call next().',
  'WTL-W005': 'Duplicate or missing item keys were found.',
};
export const transferWarningUrl = (code: string): string =>
  `https://ui.warlockcode.com/components/transfer-list/warnings#${code.toLowerCase()}`;
export interface TransferMiddlewareContext {
  items: TransferKey[];
  from: string;
  to: string;
  meta: Record<string, unknown>;
  aborted?: string;
  next(): void;
  abort(reason?: string): void;
}
export type TransferMiddleware = (ctx: TransferMiddlewareContext) => unknown;
export interface TransferPluginContext {
  api: TransferApi;
  on(event: string, handler: (...args: unknown[]) => void): () => void;
  registerSlot(name: string, render: () => WarTransferListTemplateResult | string): void;
}
export interface TransferListPlugin {
  name: string;
  version?: string;
  setup(ctx: TransferPluginContext): void | (() => void);
  teardown?: () => void;
}
export interface TransferApi {
  version: string;
  isReady(): boolean;
  moveTo(
    ids: readonly TransferKey[],
    target: string,
    options?: { index?: number; silent?: boolean; source?: string },
  ): Promise<TransferResult>;
  moveAll(
    direction: TransferDirection,
    options?: { scope?: 'all' | 'visible'; includeDisabled?: boolean },
  ): Promise<TransferResult>;
  select(
    ids: readonly TransferKey[],
    options?: { list?: string; mode?: 'replace' | 'add' | 'toggle' },
  ): TransferKey[];
  clear(scope?: 'left' | 'right' | 'all'): void;
  getSelection(): { left: TransferKey[]; right: TransferKey[] };
  scrollToItem(
    id: TransferKey,
    options?: {
      align?: 'start' | 'center' | 'end' | 'nearest';
      behavior?: 'auto' | 'smooth';
    },
  ): Promise<boolean>;
  focusItem(
    id: TransferKey,
    options?: { preventScroll?: boolean; select?: boolean },
  ): Promise<boolean>;
  focusList(list: string): boolean;
  getFocusedItem(): { id: TransferKey; list: string } | undefined;
  refresh(options?: {
    preserveSelection?: boolean;
    preserveScroll?: boolean;
    reload?: boolean;
  }): Promise<void>;
  getState(): Record<string, unknown>;
  setState(
    partial: Record<string, unknown>,
    options?: { silent?: boolean; merge?: boolean },
  ): void;
  moveWithin(ids: readonly TransferKey[], index: number): boolean;
  on(event: string, handler: (...args: unknown[]) => void): () => void;
  off(event: string, handler: (...args: unknown[]) => void): void;
  once(event: string, handler: (...args: unknown[]) => void): () => void;
  transaction<T>(fn: (api: TransferApi) => T | Promise<T>): Promise<T>;
  use(plugin: TransferListPlugin): void;
  unuse(name: string): boolean;
  addMiddleware(
    stage: 'validate' | 'transform' | 'commit',
    fn: TransferMiddleware,
  ): () => void;
}
/** The nine documented core methods of the handle. */
export const transferApiMethods = [
  'moveTo',
  'moveAll',
  'select',
  'clear',
  'scrollToItem',
  'focusItem',
  'refresh',
  'getState',
  'setState',
] as const;
export interface TransferCustomButton {
  id: string;
  label: string;
  icon?: string;
  onClick?: (api: WarTransferList) => void;
  isDisabled?: (api: WarTransferList) => boolean;
}
