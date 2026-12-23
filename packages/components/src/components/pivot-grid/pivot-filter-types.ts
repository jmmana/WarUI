export type WarPivotGridSortOrder = 'asc' | 'desc' | 'none';


/** What a custom comparator sees of a member. */
export interface WarPivotGridMemberDescriptor {
  key: string;
  label: string;
  level: string;
  attributes: Readonly<Record<string, unknown>>;
}


export interface WarPivotGridSortConfig {
  order?: WarPivotGridSortOrder;
  mode?: 'label' | 'value' | 'custom' | 'comparator';
  /** Value id or field of the measure that drives a value sort. */
  measure?: string;
  /** Column member keys: sort by that column's measure instead of the total. */
  columnPath?: readonly string[];
  comparator?: (
    a: WarPivotGridMemberDescriptor,
    b: WarPivotGridMemberDescriptor,
  ) => number;
  customOrder?: readonly string[];
  unlistedMembersPosition?: 'first' | 'last';
  tieBreaker?: 'label' | 'dataOrder';
}


export type WarPivotGridLabelOperator =
  | 'contains'
  | 'notContains'
  | 'beginsWith'
  | 'notBeginsWith'
  | 'endsWith'
  | 'notEndsWith'
  | 'equals'
  | 'notEquals'
  | 'between'
  | 'notBetween'
  | 'greaterThan'
  | 'lessThan';


export type WarPivotGridValueOperator =
  | 'equals'
  | 'notEquals'
  | 'greaterThan'
  | 'greaterOrEqual'
  | 'lessThan'
  | 'lessOrEqual'
  | 'between'
  | 'notBetween';


export type WarPivotGridPeriodUnit =
  'day' | 'week' | 'month' | 'quarter' | 'year';


export type WarPivotGridFilter =
  | {
      type: 'members';
      include?: readonly unknown[];
      exclude?: readonly unknown[];
    }
  | {
      type: 'label';
      operator: WarPivotGridLabelOperator;
      value: string;
      valueTo?: string;
      caseSensitive?: boolean;
      inclusive?: boolean;
      numericCollation?: boolean;
    }
  | {
      type: 'value';
      measure?: string;
      operator: WarPivotGridValueOperator;
      value: number;
      valueTo?: number;
      nullsPass?: boolean;
      usePrecision?: boolean;
    }
  | {
      type: 'topN';
      direction?: 'top' | 'bottom';
      count: number;
      measure?: string;
      tiePolicy?: 'strict' | 'includeTies';
      autoSort?: boolean;
      scope?: 'perParent' | 'global';
    }
  | {
      type: 'topPercent';
      direction?: 'top' | 'bottom';
      percent: number;
      measure?: string;
      rounding?: 'round' | 'floor' | 'ceil';
      minCount?: number;
      scope?: 'perParent' | 'global';
    }
  | {
      type: 'topSum';
      direction?: 'top' | 'bottom';
      threshold: number;
      thresholdKind?: 'absolute' | 'percentOfTotal';
      measure?: string;
      includeCrossingMember?: boolean;
      negativeValues?: 'exclude' | 'include';
      scope?: 'perParent' | 'global';
    }
  | {
      type: 'date';
      operator?: 'between' | 'before' | 'after' | 'equals' | 'relative';
      from?: Date | string;
      to?: Date | string;
      relative?: {
        unit: WarPivotGridPeriodUnit;
        direction: 'last' | 'next' | 'this';
        count?: number;
        includeCurrent?: boolean;
      };
      referenceDate?: Date | string;
      timeZone?: string;
      fiscalYearStartMonth?: number;
      weekStartDay?: number;
    };


export type PivotFilterKind = WarPivotGridFilter['type'];
