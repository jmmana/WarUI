import type {
  WarAccordionChangeDetail,
  WarAccordionExpandedDetail,
  WarAccordionData,
} from './war-accordion.js';
import type {
  WarAccordionReorderDetail,
  WarAccordionReorderSource,
} from './accordion-reorder.js';

/** Detail of the cancelable before events; `waitUntil` defers the change until the promise settles. */
export interface WarAccordionBeforeDetail extends WarAccordionChangeDetail {
  waitUntil(task: Promise<unknown>): void;
}

/** Event whose detail type is inferred from its name. */
export type WarAccordionEvent<T> = CustomEvent<T>;

/** Payload types of every `war-` event, keyed by the short name used with `on()`. */
export interface WarAccordionEventMap<TItem = WarAccordionData> {
  'before-expand': WarAccordionBeforeDetail;
  'before-collapse': WarAccordionBeforeDetail;
  'item-expand': WarAccordionChangeDetail;
  'item-collapse': WarAccordionChangeDetail;
  'expanded-change': WarAccordionExpandedDetail;
  'item-focus': { value: string; index: number };
  'focus-change': { value: string; index: number };
  'filter-change': { ids: string[]; total: number; source: string };
  'search-change': { query: string };
  'active-match-change': { index: number; total: number; value: string };
  reorder: { value: string; from: number; to: number };
  'before-reorder': Omit<WarAccordionReorderDetail, 'order'>;
  'item-reorder': WarAccordionReorderDetail;
  'item-move': {
    itemId: string;
    fromSection: string;
    toSection: string;
    fromIndex: number;
    toIndex: number;
  };
  'selection-change': {
    selectedIds: string[];
    added: string[];
    removed: string[];
  };
  'section-toggle': { id: string; collapsed: boolean };
  'value-change': {
    value: string | string[] | null;
    previousValue: string | string[] | null;
    source: 'user' | 'api';
  };
  'item-toggle': { itemId: string; expanded: boolean };
  'expand-end': { value: string };
  'collapse-end': { value: string };
  upgrade: { items: number };
  'invalid-reveal': { ids: string[] };
  'bulk-action': { actionId: string; ids: string[] };
  'sticky-change': { itemId: string; stuck: boolean };
  'before-print': { mode: string };
  'after-print': { mode: string };
  'items-change': { items: ReadonlyArray<TItem | null> | undefined };
  'cache-change': { reason: string; ids: string[] };
  'content-resize': { value: string; height: number };
  refresh: { items: number };
  hydrated: Record<string, never>;
  error: { code: string; value?: string; message: string };
}

export type WarAccordionEventName =
  keyof WarAccordionEventMap | `custom:${string}`;
export type WarAccordionEventDetail<
  K extends WarAccordionEventName,
  TItem = WarAccordionData,
> = K extends keyof WarAccordionEventMap<TItem>
  ? WarAccordionEventMap<TItem>[K]
  : unknown;

export type { WarAccordionReorderSource };
