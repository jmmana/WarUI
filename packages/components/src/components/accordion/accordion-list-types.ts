import type { WarAccordionSection } from './accordion-sections.js';
import type { WarAccordionItem } from './war-accordion-item.js';

export type WarAccordionExpandMode = 'single' | 'multiple';
export type WarAccordionOverflowPolicy =
  'close-oldest' | 'close-newest' | 'block';
export type WarAccordionModeChangeStrategy =
  'keep-first' | 'keep-last-opened' | 'keep-focused' | 'collapse-all';
export type WarAccordionSearchScope = 'header' | 'content' | 'both';
export type WarAccordionAutoExpand = 'none' | 'content' | 'all';
export type WarAccordionFilterCombine = 'and' | 'or';
export type WarAccordionFilterPredicate = (
  item: WarAccordionItem,
  data: WarAccordionData,
  query: string,
) => boolean;
export type WarAccordionSource =
  | 'user'
  | 'api'
  | 'find'
  | 'mode-change'
  | 'search'
  | 'hash'
  | 'storage'
  | 'parentCollapse';
export type WarAccordionErrorCode =
  | 'item-not-found'
  | 'blocked-by-limit'
  | 'not-collapsible'
  | 'guard-failed'
  | 'REENTRANCY_LIMIT';
export type WarAccordionGuard = (
  detail: WarAccordionChangeDetail,
) => boolean | Promise<boolean>;
/** Where open values are kept between visits; `load` may be asynchronous. */
export interface WarAccordionPersistence {
  load(): string[] | null | Promise<string[] | null>;
  save(values: string[]): void | Promise<void>;
}
export interface WarAccordionBulkResult {
  changed: string[];
  blocked: string[];
}
export type WarAccordionData = Readonly<Record<string, unknown>>;

export interface WarAccordionChangeDetail {
  value: string;
  index: number;
  expanded: boolean;
  source: WarAccordionSource;
}
export interface WarAccordionExpandedDetail extends WarAccordionChangeDetail {
  /** Expanded values in document order. */
  values: string[];
  reason: WarAccordionSource;
}
export interface WarAccordionResult {
  status:
    | 'opened'
    | 'closed'
    | 'unchanged'
    | 'blocked'
    | 'not-found'
    | 'pending'
    | 'queued';
  code?: WarAccordionErrorCode;
  /** Present when the call was queued; resolves with the final result. */
  done?: Promise<WarAccordionResult>;
}
export interface WarAccordionMethodOptions {
  /** Skips the cancelable before event and the guard. */
  silent?: boolean;
  focus?: boolean;
  scrollIntoView?: boolean;
}

export type WarAccordionFocusOnRemove = 'next' | 'previous' | 'container';
export type WarAccordionOrientation = 'vertical' | 'horizontal';
export type WarAccordionHeaderWrap = 'wrap' | 'truncate';
export type WarAccordionAlignment = 'start' | 'center' | 'end';
export type WarAccordionSSRMountStrategy =
  'same' | 'eager-all' | 'expanded-only';
export type WarAccordionMountStrategy = 'eager' | 'lazy' | 'unmount';
/** Global defaults applied to every accordion created afterwards. */
export interface WarAccordionDefaults {
  collapsible: boolean;
  expandMode: WarAccordionExpandMode;
  duration: number;
  density: 'compact' | 'comfortable' | 'spacious' | '';
  variant: string;
}

/** The theme feature module, loaded on demand. */
export type Theme = typeof import('./features/theme.js');
/** The persistence feature module, loaded on demand. */
export type Persist = typeof import('./features/persist.js');
/** One row of the list: an item or a section heading. */
export type UnitOf =
  | { kind: 'item'; entry: WarAccordionData; index: number; collapsed: boolean }
  | { kind: 'section'; section: WarAccordionSection; collapsed: boolean };
