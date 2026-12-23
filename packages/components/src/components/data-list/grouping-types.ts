/**
 * Pure grouping, tree and index helpers for WarDataList (area A05).
 * No DOM access: everything here is deterministic and unit-testable.
 */

export type WarDataListGroupKey = string | number | boolean;


export type WarDataListGroupResult =
  | WarDataListGroupKey
  | { key: WarDataListGroupKey; label?: string }
  | null
  | undefined;


export type WarDataListGroupFn = (
  item: unknown,
  index: number,
) => WarDataListGroupResult;


export type WarDataListGroupSpec = string | WarDataListGroupFn;


export interface WarDataListGroup {
  /** Stable id, unique across the whole tree of groups (path of keys). */
  id: string;
  key: unknown;
  label: string;
  level: number;
  /** True for the bucket collecting null, undefined and empty-string keys. */
  empty: boolean;
  /** Direct item indexes (only for leaf groups). */
  indexes: number[];
  /** Number of items in this group including nested groups. */
  count: number;
  children: WarDataListGroup[];
}


export interface WarDataListGroupOptions {
  groupBy: WarDataListGroupSpec | WarDataListGroupSpec[] | null | undefined;
  field: (item: unknown, name: string, index: number) => unknown;
  emptyLabel?: string;
  order?: 'asc' | 'desc' | 'none';
  comparator?: (
    a: { key: unknown; label: string },
    b: { key: unknown; label: string },
  ) => number;
  itemComparator?: (a: unknown, b: unknown) => number;
  emptyPosition?: 'first' | 'last' | 'sorted';
  locale?: string;
  collation?: Intl.CollatorOptions;
  labelFor?: (key: unknown, field: string | undefined) => string | undefined;
  warn?: (message: string) => void;
}


export const SEP = '\u001f';
