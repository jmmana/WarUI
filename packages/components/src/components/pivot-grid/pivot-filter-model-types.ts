import type { WarPivotGridFilter, WarPivotGridSortConfig } from './pivot-filter-sort.js';
import type { PivotEngineConfig, WarPivotGridValue, WarPivotGridRecordContext } from './pivot-engine.js';
import type { WarPivotGridRecord } from './pivot-schema.js';

export const FILTER_STATE_VERSION = 1;



export type WarPivotGridEvaluationStage =
  'report' | 'member' | 'value' | 'topBottom';



export const DEFAULT_ORDER: readonly WarPivotGridEvaluationStage[] = [
  'report',
  'member',
  'value',
  'topBottom',
];



export interface WarPivotGridReportFilter {
  field: string;
  display?: 'dropdown' | 'slicer';
  multiSelect?: boolean;
  showItemsWithNoData?: boolean;
}



/** Where a filter state may be stored; nothing is stored without it. */
export interface WarPivotGridStateStorage {
  getItem(key: string): string | null | Promise<string | null>;
  setItem(key: string, value: string): void | Promise<void>;
}



export interface WarPivotGridFilterState {
  version: number;
  filters: Record<string, WarPivotGridFilter[]>;
  report: Record<string, unknown[]>;
}



export interface WarPivotGridSortState {
  version: number;
  fields: Record<string, WarPivotGridSortConfig>;
}



export interface WarPivotGridFilterStep {
  stage: WarPivotGridEvaluationStage;
  field: string;
  type: string;
  description: string;
  membersBefore: number;
  membersAfter: number;
}



export interface WarPivotGridFilterExplanation {
  order: readonly WarPivotGridEvaluationStage[];
  totalsMode: 'visible' | 'all';
  steps: WarPivotGridFilterStep[];
}



export interface WarPivotGridClearOptions {
  includeReportFilters?: boolean;
  includeSorts?: boolean;
  preserveLocked?: boolean;
  force?: boolean;
}



/** What the model needs from the grid. */
export interface PivotFilterHost {
  engineConfig(): PivotEngineConfig;
  records(): readonly WarPivotGridRecord[];
  rows(): readonly string[];
  columns(): readonly string[];
  values(): readonly WarPivotGridValue[];
  /** Member checklist filters kept by the field list popup. */
  memberFilters(): ReadonlyMap<
    string,
    { type: 'include' | 'exclude'; values: unknown[] }
  >;
  setMemberFilter(
    field: string,
    f: { type: 'include' | 'exclude'; values: unknown[] } | undefined,
  ): void;
  reportFilters(): readonly WarPivotGridReportFilter[];
  allowMultiple(): boolean;
  order(): readonly WarPivotGridEvaluationStage[];
  locale(): string | undefined;
  emit(name: string, detail: unknown, cancelable?: boolean): boolean;
  warn(message: string): void;
  changed(): void;
  locked(field: string): boolean;
  fieldCaption(field: string): string;
  descriptions(): Readonly<Record<string, string>> | undefined;
  now(): Date;
}



export type Ctx = WarPivotGridRecordContext;

export type StageTests = Record<WarPivotGridEvaluationStage, ((c: Ctx) => boolean)[]>;



export type AggregateEntry = {
  field: string;
  filter: WarPivotGridFilter;
  stage: 'value' | 'topBottom';
};



export type DescribeFormat = (d: Record<string, unknown>, fallback: string) => string;
