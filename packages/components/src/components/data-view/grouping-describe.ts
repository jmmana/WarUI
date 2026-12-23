import type { WarDataViewItem, WarDataViewGroupContext, WarDataViewTemplateResult, WarDataViewGroupSpec } from './types.js';
import type { WarDataViewGroupAggregate } from './groupaggs.js';
import type { WarDataViewGroupPanelConfig, WarDataViewGroupableField } from './grouppanel.js';
import type { WarDataViewIndexBarConfig } from './groupindex.js';
import type { WarDataViewSectionOptions } from './groupgrid.js';

export type Entry = [string | number, WarDataViewItem];


export interface WarDataViewGroupInfo {
  /** Stable identity: the plain key at level 0, a JSON key path deeper. */
  key: string;
  label: string;
  level: number;
  parentKey?: string;
  keyPath: string[];
  count: number;
  /** Items under the group after filtering, including descendants. */
  leafCount?: number;
  childCount?: number;
  aggregates?: Record<string, unknown>;
  /** Keys of every item under the group. */
  keys?: (string | number)[];
}


export interface WarDataViewGroupsChange {
  groups: WarDataViewGroupInfo[];
}


export interface WarDataViewExpansionAdapter {
  get(key: string): string | null;
  set(key: string, value: string): void;
  remove(key: string): void;
}

export interface WarDataViewExpansionPersistence {
  storage: 'local' | 'session' | WarDataViewExpansionAdapter;
  key: string;
  version?: number;
  /** Write debounce in milliseconds, default 250. */
  debounce?: number;
}


export type WarDataViewGroupSort =
  | 'asc'
  | 'desc'
  | 'source'
  | ((a: WarDataViewGroupInfo, b: WarDataViewGroupInfo) => number);


/** Extra grouping options, set through the single `groupOptions` property. */
export interface WarDataViewGroupOptions {
  /** One sort for every level, or one entry per level. */
  groupSort?: WarDataViewGroupSort | WarDataViewGroupSort[];
  /** 'key', 'count' or an aggregate id. */
  groupSortBy?: string | string[];
  /** Keys that come first, in this order (one list, or one per level). */
  groupOrder?: string[] | string[][];
  /** Initial expansion, for every level or per level. Default true. */
  groupsExpandedByDefault?: boolean | boolean[];
  expansionPersistence?: WarDataViewExpansionPersistence;
  /** Label of the group for null and undefined keys. Default 'Ungrouped'. */
  nullGroupLabel?: string;
  /** Puts empty strings in the null group. Default false. */
  treatEmptyStringAsNull?: boolean;
  nullGroupPosition?: 'first' | 'last' | 'sorted';
  /** Predefined keys per level (one list, or one per level). */
  groupKeys?: string[] | string[][];
  /** Renders predefined keys that have no items. */
  showEmptyGroups?: boolean;
  /** Message inside an empty, expanded group. */
  emptyGroupMessage?: string;
  /** Header count: false hides it, 'leaves' (default) counts items, 'children' counts subgroups. */
  groupCount?: boolean | 'leaves' | 'children';
  /** Formats the count; the output is rendered as text. */
  groupAggregates?: WarDataViewGroupAggregate[];
  /** Renders the footer of an expanded group. */
  groupFooterTemplate?: (
    context: WarDataViewGroupContext,
  ) => WarDataViewTemplateResult;
  /** Extra class for a header, per group. */
  groupHeaderClass?: string | ((group: WarDataViewGroupContext) => string);
  /** Shows the interactive group-by panel. */
  groupPanel?: boolean | WarDataViewGroupPanelConfig;
  groupableFields?: WarDataViewGroupableField[];
  /** Alphabetical jump bar over the top-level groups. */
  indexBar?: boolean | WarDataViewIndexBarConfig;
  indexKey?: (group: WarDataViewGroupInfo) => string;
  /** Expand the target group when jumping. Default true. */
  indexJumpExpands?: boolean;
  /** Gap between items inside a section of a grouped grid. */
  itemGap?: number | string;
  /** Gap between sections. */
  sectionGap?: number | string;
  /** Per-section grid overrides. */
  sectionOptions?: (
    group: WarDataViewGroupContext,
  ) => WarDataViewSectionOptions;
  /** Tri-state selection checkbox on group headers. */
  groupSelectable?: boolean;
  /** Selection ignores items the filter hides. Default false. */
  selectionRespectsFilter?: boolean;
  /** Expands every group that has matches while a search is active. */
  autoExpandOnSearch?: boolean;
  /** Restores the pre-search expansion when the search clears. Default true. */
  restoreExpansionOnClear?: boolean;
  groupSummaryPosition?: 'header' | 'footer' | 'both';
  grandTotal?: boolean;
  groupCountFormat?: (count: number, group: WarDataViewGroupInfo) => string;
  /** BCP 47 locale for count formatting. */
  locale?: string;
}


export interface WarDataViewGroupingOptions extends WarDataViewGroupOptions {
  groupBy: WarDataViewGroupSpec | WarDataViewGroupSpec[] | undefined;
  groupHeaderLabel?: (key: string, group: WarDataViewGroupInfo) => string;
  groupKeyEquals?: (a: unknown, b: unknown) => boolean;
  maxGroupDepth?: number;
}


export interface Node extends WarDataViewGroupInfo {
  raw: unknown;
  aggregates?: Record<string, unknown>;
  entries: Entry[];
  children: Node[];
}


export const UNGROUPED = 'Ungrouped';

/** Stable key of the null group, independent of its label. */
export const NULL_GROUP_KEY = '__null__';


/** Resolves a dot-notation path such as `owner.team`. */
export function resolveGroupPath(item: unknown, path: string): unknown {
  let current: unknown = item;
  for (const part of path.split('.')) {
    if (current == null || typeof current !== 'object') return undefined;
    current = (current as Record<string, unknown>)[part];
  }
  return current;
}


export const isPrimitive = (value: unknown): boolean =>
  value == null || (typeof value !== 'object' && typeof value !== 'function');


export function describeKey(value: unknown): { raw: unknown; label?: string } {
  if (
    value &&
    typeof value === 'object' &&
    !(value instanceof Date) &&
    'key' in value
  ) {
    const wrapped = value as { key: unknown; label?: unknown };
    return {
      raw: wrapped.key,
      label:
        wrapped.label == null
          ? undefined
          : typeof wrapped.label === 'string'
            ? wrapped.label
            : JSON.stringify(wrapped.label),
    };
  }
  return { raw: value };
}
