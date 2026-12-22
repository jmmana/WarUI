import type { WarTransferList } from './war-transfer-list.js';
import { type TemplateResult } from 'lit';

import { type TransferKey, type TransferSkipped } from './transfer-model.js';

import { type TransferSnapshot } from './transfer-state.js';

import { type TransferSearchOptions } from './transfer-search.js';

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
export interface TransferCustomButton {
  id: string;
  label: string;
  icon?: string;
  onClick?: (api: WarTransferList) => void;
  isDisabled?: (api: WarTransferList) => boolean;
}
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

export type TransferBeforeHook = (
  detail: TransferBeforeDetail,
) => boolean | TransferKey[] | void | Promise<boolean | TransferKey[] | void>;
