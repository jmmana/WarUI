
import { type TransferKey } from './transfer-model.js';

import { type WarTransferListTemplateResult, type TransferDirection, type TransferResult } from './transfer-types.js';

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
/** Gets the documentation URL of a warning code. */
export const getTransferWarningUrl = (code: string): string =>
  `https://ui.warlockcode.com/components/transfer-list/warnings#${code.toLowerCase()}`;
export { getTransferWarningUrl as transferWarningUrl };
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
  registerSlot(
    name: string,
    render: () => WarTransferListTemplateResult | string,
  ): void;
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
