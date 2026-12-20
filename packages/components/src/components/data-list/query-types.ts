import { operators } from './query-filter.js';

export type WarDataListQueryDirection = 'asc' | 'desc';

export interface WarDataListQueryCollation {
  locale?: string;
  numeric?: boolean;
  sensitivity?: 'base' | 'accent' | 'case' | 'variant';
  caseFirst?: 'upper' | 'lower' | 'false';
}

export interface WarDataListQuerySortField {
  field: string;
  label?: string;
  comparator?: (a: unknown, b: unknown) => number;
  valueGetter?: (item: unknown) => unknown;
  nullsPosition?: 'first' | 'last';
  collation?: WarDataListQueryCollation;
}

export interface WarDataListQuerySortEntry {
  field: string;
  direction: WarDataListQueryDirection;
}

export interface WarDataListQueryFilterField {
  field: string;
  label?: string;
  type?: string;
  operators?: string[];
  valueGetter?: (item: unknown) => unknown;
}

export interface WarDataListQueryCondition {
  field: string;
  operator: string;
  value?: unknown;
}

export interface WarDataListQueryGroup {
  logic: 'and' | 'or';
  not?: boolean;
  children: (WarDataListQueryCondition | WarDataListQueryGroup)[];
}

export type WarDataListQueryFilterModel =
  WarDataListQueryCondition[] | WarDataListQueryGroup;

export interface WarDataListQueryNormalize {
  caseInsensitive?: boolean;
  ignoreDiacritics?: boolean;
  locale?: string;
  custom?: (text: string) => string;
}

export interface WarDataListQueryFuzzy {
  threshold?: number;
  maxDistance?: number;
  fieldWeights?: Record<string, number>;
  rankResults?: boolean;
}

export interface WarDataListQueryOperator {
  label?: string;
  serverKey?: string;
  editor?: string;
  predicate: (value: unknown, operand: unknown) => boolean;
}
