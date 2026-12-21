/** Field schema, type inference, calculated fields and date hierarchies. */

export type PivotDataType = 'number' | 'string' | 'boolean' | 'date';

export type PivotArea = 'rows' | 'columns' | 'values' | 'filters';

export type PivotDateLevel = 'year' | 'quarter' | 'month' | 'week' | 'day';

export type WarPivotGridRecord = Record<string, unknown>;


export interface PivotDateHierarchy {
  levels: readonly PivotDateLevel[];
  /** First month (1-12) of the fiscal year. Default 1. */
  fiscalYearStartMonth?: number;
  /** `iso` (ISO 8601) or `locale` (weeks start on `weekStartDay`). */
  weekRule?: 'iso' | 'locale';
  /** 0 = Sunday. Used by the `locale` week rule. */
  weekStartDay?: number;
  /** `UTC` (default), `local` or an IANA zone name. */
  timeZone?: string;
  memberFormat?: (level: PivotDateLevel, member: PivotDateMember) => string;
}


export interface PivotDateMember {
  year: number;
  quarter: number;
  month: number;
  week: number;
  day: number;
}


/** How date members are labelled. */
export interface WarPivotGridDateFormat {
  /** `short`, `medium` or `long` presets of `Intl.DateTimeFormat`. */
  preset?: 'short' | 'medium' | 'long';
  options?: Intl.DateTimeFormatOptions;
  locale?: string;
  /** Applied before grouping, so the member of a day depends on the zone. */
  timeZone?: string;
}


export interface WarPivotGridField {
  /** Groups a date field into one level, e.g. `month` makes `2024-01` members. */
  groupBy?: PivotDateLevel;
  dateFormat?: WarPivotGridDateFormat;
  name: string;
  caption?: string;
  dataType?: PivotDataType;
  format?: unknown;
  allowedAreas?: readonly PivotArea[];
  visible?: boolean;
  calculate?: (record: WarPivotGridRecord) => unknown;
  dependsOn?: readonly string[];
  dateHierarchy?: PivotDateHierarchy;
  sortBy?: 'key' | 'caption' | 'custom';
  sortOrder?: 'asc' | 'desc' | 'none';
  sortMode?: 'label' | 'value' | 'custom' | 'comparator';
  sortByMeasure?: string;
  sortByColumnPath?: readonly string[];
  tieBreaker?: 'label' | 'dataOrder';
  unlistedMembersPosition?: 'first' | 'last';
  comparator?: (
    a: {
      key: string;
      label: string;
      level: string;
      attributes: Readonly<Record<string, unknown>>;
    },
    b: {
      key: string;
      label: string;
      level: string;
      attributes: Readonly<Record<string, unknown>>;
    },
  ) => number;
  /** An initial filter, applied when the fields are set. */
  filter?: unknown;
  /** A locked filter cannot be removed by the UI. */
  filterLocked?: boolean;
  customOrder?: readonly unknown[];
  compare?: (
    a: { key: string; caption: string },
    b: { key: string; caption: string },
  ) => number;
  sortLocale?: string;
  isKey?: boolean;
  displayFolder?: string;
  allowRemove?: boolean;
}


export interface WarPivotGridHierarchy {
  name: string;
  /** Level based: the fields from the top level to the leaf level. */
  levels?: readonly string[];
  /** Parent-child: the field holding the parent key. */
  parentKey?: string;
  /** Parent-child: the field holding this record's own key. */
  childKey?: string;
  hideEmptyLevels?: boolean;
  orphanPolicy?: 'root' | 'drop' | 'error';
}


export interface WarPivotGridInferOptions {
  sampleSize?: number;
  /** Share of sampled values that must fit a type. Default 0.9. */
  threshold?: number;
  dateFormats?: readonly ('iso' | 'us' | 'eu')[];
  numericStrings?: boolean;
}


export interface PivotInferredField {
  type: PivotDataType;
  source: 'inferred' | 'explicit';
  /** Share of sampled values that matched `type`. */
  ratio: number;
  sampled: number;
}


export interface PivotDiagnostic {
  code: string;
  field?: string;
  message: string;
  count?: number;
}


export interface PivotFieldQuality {
  nulls: number;
  invalid: number;
  coerced: number;
}
