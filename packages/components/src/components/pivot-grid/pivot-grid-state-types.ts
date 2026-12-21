import type { TemplateResult } from 'lit';
import { type WarPivotGridHistoryOptions, type WarPivotGridStateDiagnostic, type WarPivotGridStateEnvelope, type WarPivotGridStateSecurity, type WarPivotGridStateSlice, type WarPivotGridUrlOptions } from './pivot-state.js';
import type { WarPivotGridChartAdapter, WarPivotGridChartDataOptions } from './pivot-chart.js';
import type { WarPivotGridCellTarget } from './pivot-interact.js';
import type { WarPivotGridValue } from './pivot-engine.js';
import type { WarPivotGridRecord } from './pivot-schema.js';

export type WarPivotGridTemplateResult = TemplateResult;
export type WarPivotGridValuesPlacement = 'columns' | 'rows';
export type WarPivotGridMemberAxis = 'rows' | 'columns';

/** Context passed to the header and toggle templates. */
export interface WarPivotGridHeaderContext {
  label: string;
  path: string[];
  level: number;
  axis: WarPivotGridMemberAxis;
  expanded: boolean;
  expandable: boolean;
  /** The member as the data holds it. */
  member?: string;
  depth?: number;
  isExpanded?: boolean;
  childCount?: number;
  toggle?: () => void;
}

export interface WarPivotGridBranch {
  label: string;
  /** Values by measure id; shown in the grand total column. */
  values: Record<string, number>;
  childCountHint?: number;
}

export type WarPivotGridLoadChildren = (request: {
  path: readonly string[];
  signal: AbortSignal;
}) => Promise<readonly WarPivotGridBranch[]>;

export interface WarPivotGridDrillDownOptions {
  enabled?: boolean;
  initialExpandDepth?: number;
  levelHeaderButtons?: boolean;
  focusMode?: boolean;
  focusOriginalContext?: boolean;
}

/** A lightweight handle to one member of the drawn headers. */
export interface WarPivotGridMember {
  axis: WarPivotGridMemberAxis;
  path: readonly string[];
  key: string;
  label: string;
  level: number;
  childCount: number;
  isExpanded: boolean;
  isValid: boolean;
  pinned: boolean;
  parent: WarPivotGridMember | null;
  children: readonly WarPivotGridMember[];
  expand(): void;
  collapse(): void;
}

export interface WarPivotGridCell extends WarPivotGridCellTarget {
  value: unknown;
  formattedValue: string;
  getRecords(): Promise<WarPivotGridRecord[]>;
}

export interface WarPivotGridInteractionState {
  version: number;
  expandedRows: readonly (readonly string[])[];
  collapsedRows: readonly (readonly string[])[];
  expandedColumns: readonly (readonly string[])[];
  collapsedColumns: readonly (readonly string[])[];
  active?: { rowPath: readonly string[]; colPath: readonly string[] };
  pinned: readonly (readonly string[])[];
  focusPath: readonly string[];
}

export interface WarPivotGridConditionalA11y {
  enabled?: boolean;
  /** Draws a pattern per rule so colour is not the only cue. */
  patterns?: boolean;
  /** Reads the matching rule descriptions after the value. */
  announceRules?: boolean;
  legend?: boolean;
}

export interface WarPivotGridFormattingOptions {
  cacheSize?: number;
  diagnostics?: boolean;
}

export interface WarPivotGridStorageAdapter {
  load(key: string): unknown;
  save(key: string, envelope: WarPivotGridStateEnvelope): void | Promise<void>;
  remove(key: string): void | Promise<void>;
}

export interface WarPivotGridExpansionState {
  mode: 'paths' | 'level' | 'all';
  level?: number;
  rows?: { path: string[]; expanded: boolean }[];
  columns?: { path: string[]; expanded: boolean }[];
}

export interface WarPivotGridSetStateOptions {
  include?: readonly WarPivotGridStateSlice[];
  exclude?: readonly WarPivotGridStateSlice[];
  mergeMode?: 'replace' | 'merge';
  mode?: 'strict' | 'lenient';
  animateRestore?: boolean;
  source?: string;
  label?: string;
  origin?: string;
}

export interface WarPivotGridSetStateResult {
  ok: boolean;
  code?: string;
  applied: WarPivotGridStateSlice[];
  diagnostics: WarPivotGridStateDiagnostic[];
}

export interface WarPivotGridStateOptions {
  stateAppTag?: string;
  stateChangeDebounceMs?: number;
  initialState?: unknown;
  memberKeyResolver?: (
    member: string,
    depth: number,
    path: readonly string[],
  ) => string;
  persistence?: {
    adapter?: 'localStorage' | WarPivotGridStorageAdapter;
    key?: string;
    autoSave?: boolean;
    autoRestore?: boolean;
    expansionMode?: 'paths' | 'level' | 'all';
    crossTab?: 'off' | 'views' | 'views+state';
    onExternalChange?: 'apply' | 'prompt' | 'ignore';
    security?: WarPivotGridStateSecurity;
    startupOrder?: ('url' | 'storage' | 'defaultView' | 'initialState')[];
  };
  history?: WarPivotGridHistoryOptions;
  views?: {
    picker?: boolean;
    defaultViewId?: string;
    confirmOnSwitchWhenDirty?: boolean;
  };
  urlSync?: WarPivotGridUrlOptions & {
    enabled?: boolean;
    paramName?: string;
    mode?: 'query' | 'hash';
    historyMode?: 'push' | 'replace';
  };
  reporting?: {
    showStateSummary?: boolean;
    summaryPosition?: 'top' | 'bottom';
  };
}

export type WarPivotGridMemberAxisState = WarPivotGridExpansionState;

export type WarPivotGridExportMenuItem =
  'csv' | 'xlsx' | 'json' | 'pdf' | 'print';

export interface WarPivotGridPrintOptions {
  pageBreakAtGroupLevel?: number;
  repeatHeaders?: boolean;
  showPreview?: boolean;
  maxRows?: number;
}

export interface WarPivotGridChartTypeOptions {
  allowed?: readonly string[];
  autoSuggest?: boolean;
}

export interface WarPivotGridChartBindSpec {
  adapter?: WarPivotGridChartAdapter;
  element?: Element | undefined;
  debounceMs?: number;
  chartType?: string;
  mapping?: WarPivotGridChartDataOptions;
  pointClickAction?: 'none' | 'select' | 'drill';
  syncSelection?: boolean;
}

export interface WarPivotGridPivotState {
  version: 1;
  fields: {
    rows: readonly string[];
    columns: readonly string[];
    values: readonly WarPivotGridValue[];
  };
  layout: unknown;
  format: unknown;
  chartType?: string;
  chartTypeManual?: boolean;
}

/** Writes the chart data to `data` and the type to `type` of any element. */
