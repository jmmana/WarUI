/** The field layout model shared by the field list and the grouping bar. No DOM. */

export type WarPivotGridArea = 'rows' | 'columns' | 'values' | 'filters';

export type WarPivotGridLayoutSource =
  'drag' | 'keyboard' | 'api' | 'preset' | 'undo';


export interface WarPivotGridValueItem {
  id: string;
  field: string;
  summaryType?: string;
  caption?: string;
  format?: unknown;
}


export interface WarPivotGridLayoutState {
  version: number;
  rows: string[];
  columns: string[];
  filters: string[];
  values: WarPivotGridValueItem[];
}


export interface WarPivotGridLayoutResult {
  ok: boolean;
  errors: string[];
  /** Settles when a `waitUntil` hold ends; resolves to whether it applied. */
  committed?: Promise<boolean>;
}


export interface WarPivotGridFieldInfo {
  field: string;
  area: WarPivotGridArea | undefined;
  areaIndex: number;
  id: string;
}


export const PIVOT_LAYOUT_VERSION = 1;

export const PIVOT_AREAS: readonly WarPivotGridArea[] = [
  'rows',
  'columns',
  'values',
  'filters',
];


export interface LayoutHost {
  /** Fields known to the schema, with their rules. */
  fieldRule(field: string): {
    exists: boolean;
    allowedAreas?: readonly string[];
    allowRemove?: boolean;
  };
  updateMode(): 'immediate' | 'deferred';
  areaLimits(): Partial<Record<WarPivotGridArea, number>>;
  allowDuplicateValueFields(): boolean;
  historyLimit(): number;
  /** Fires an event; returns the event so the model can read `defaultPrevented`. */
  fire(
    name: string,
    detail: Record<string, unknown>,
    cancelable?: boolean,
  ): CustomEvent & { holds?: Promise<unknown>[] };
  /** A cancelable drop validation; returns a message to reject. */
  validateDrop(info: {
    field: string;
    area: WarPivotGridArea;
    index: number;
    source: WarPivotGridLayoutSource;
  }): string | undefined;
  /** The applied layout changed: recompute, persist, announce. */
  applied(
    layout: WarPivotGridLayoutState,
    source: WarPivotGridLayoutSource,
  ): void;
  warn(message: string): void;
}


export const emptyLayout = (): WarPivotGridLayoutState => ({
  version: PIVOT_LAYOUT_VERSION,
  rows: [],
  columns: [],
  filters: [],
  values: [],
});


export const clone = (l: WarPivotGridLayoutState): WarPivotGridLayoutState => ({
  version: l.version,
  rows: [...l.rows],
  columns: [...l.columns],
  filters: [...l.filters],
  values: l.values.map((v) => ({ ...v })),
});

export const same = (a: WarPivotGridLayoutState, b: WarPivotGridLayoutState) =>
  JSON.stringify(a) === JSON.stringify(b);
