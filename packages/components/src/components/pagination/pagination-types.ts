import type { BigNumeric } from './pagination-bigint.js';

export type WarPaginationClampPolicy = 'clamp' | 'clamp-and-emit';

export type WarPaginationDisabledStrategy = 'native' | 'aria';

/** What caused a change. */
export type WarPaginationSource =
  | 'click'
  | 'api'
  | 'jumper'
  | 'size-selector'
  | 'history'
  | 'reset'
  | 'controller';

export type WarPaginationSizeStrategy =
  'reset' | 'preserve-first' | 'keep-page';

export interface WarPaginationState {
  page: number;
  pageSize: number;
  pageCount: number;
  totalItems: number | undefined;
}

export interface WarPaginationRangeInfo extends WarPaginationState {
  start: number;
  end: number;
  isEmpty: boolean;
}

export interface WarPaginationBeforeChange {
  page: number;
  pageSize: number;
  previous: WarPaginationState;
  source: WarPaginationSource;
  /** Delays the change; resolving `false` or rejecting cancels it. */
  waitUntil(guard: Promise<unknown>): void;
  /** Sends the change to another page. */
  redirect(page: number): void;
}

export type WarPaginationVariant =
  'numeric' | 'simple' | 'compact' | 'mini' | 'dots' | 'load-more' | 'infinite';

export interface WarPaginationBreakpoint {
  /** The rule applies up to this width in pixels. */
  maxWidth: number;
  variant?: WarPaginationVariant;
  siblingCount?: number;
  boundaryCount?: number;
  /** Parts to show, as in `layout`. */
  layout?: string;
}

export type ControlType = 'first' | 'previous' | 'next' | 'last';

/** A message: a template, or one template per plural category. */
export type WarPaginationMessage =
  string | Partial<Record<Intl.LDMLPluralRule, string>>;

export type WarPaginationMessages = Record<string, WarPaginationMessage>;

export type WarPaginationBigNumeric = BigNumeric;
