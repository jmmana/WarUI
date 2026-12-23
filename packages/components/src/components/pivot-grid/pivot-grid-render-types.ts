import type { TemplateResult } from 'lit';
import type { WarPivotGridExportOptions2 } from './pivot-export.js';
import type { WarPivotGridCellContext } from './pivot-format.js';
import type { WarPivotGridValue, WarPivotGridCalculatedItem } from './pivot-engine.js';
import type { WarPivotGridRecord } from './pivot-schema.js';
import type { CubeProvider, PivotProvider, WarPivotGridStreamMessage } from './pivot-sources.js';
import type { WarPivotGridCalculatedField } from './pivot-calc.js';
import type { PivotExprValidation } from './pivot-expression.js';
import type { WarPivotGridFilterState, WarPivotGridSortState } from './pivot-filter-model.js';
import type { WarPivotGridLayoutForm, WarPivotGridViewMode } from './pivot-view.js';
import type { WarPivotGridTemplateResult, WarPivotGridValuesPlacement, WarPivotGridHeaderContext } from './pivot-grid-state-types.js';

export interface WarPivotGridExportOptions extends WarPivotGridExportOptions2 {
  valueMode?: 'formatted' | 'raw';
  includeConditionalFormatting?: boolean;
  /** Spreadsheet number format codes by value field id. */
  formatMapping?: Readonly<Record<string, string>>;
}

export interface WarPivotGridExportReport {
  skipped: readonly { id: string; type: string; reason: string }[];
}

export interface WarPivotGridSheetModel {
  rows: readonly (readonly (string | number | null)[])[];
  /** Number format code of each column of the body; `General` when none. */
  columnFormats: readonly string[];
  conditionalFormats: readonly { id: string; type: string }[];
  report: WarPivotGridExportReport;
}

/** Context of the corner renderer. */
export interface WarPivotGridCornerContext {
  captions: readonly string[];
}

/** Draws a header; a thrown error falls back to the label. */
export type WarPivotGridHeaderRenderer = (
  context: WarPivotGridHeaderContext,
) => WarPivotGridTemplateResult | string | Node;

/** What a cell renderer sees; `refresh` draws the cell again. */
export interface WarPivotGridCellRenderContext extends WarPivotGridCellContext {
  refresh: () => void;
}

export type WarPivotGridCellRenderer = (
  context: WarPivotGridCellRenderContext,
) => WarPivotGridTemplateResult | string | Node | undefined;

export type WarPivotGridHeaderTemplate = (
  context: WarPivotGridHeaderContext,
) => TemplateResult | string;

/** The persisted layout and expansion state. */
export interface WarPivotGridLayoutStateSnapshot {
  version: number;
  layoutForm: WarPivotGridLayoutForm;
  compactIndent: number;
  viewMode: WarPivotGridViewMode;
  defaultExpandDepth: number;
  expansion: {
    rows: { path: string[]; expanded: boolean }[];
    columns: { path: string[]; expanded: boolean }[];
  };
  columnWidths: Record<string, number>;
}

export interface WarPivotGridColumnResizeDetail {
  columnKey: string;
  oldWidth: number;
  newWidth: number;
}
export type WarPivotGridExpressionValidation = PivotExprValidation;

export interface WarPivotGridPivotConfig {
  version: 1;
  rows: readonly string[];
  columns: readonly string[];
  values: readonly WarPivotGridValue[];
  valuesPlacement: WarPivotGridValuesPlacement;
  valuesPosition: number | undefined;
  calculatedFields: readonly WarPivotGridCalculatedField[];
  calculatedItems: readonly WarPivotGridCalculatedItem[];
}

export interface WarPivotGridValueFieldChange {
  id: string;
  oldConfig: WarPivotGridValue;
  newConfig: WarPivotGridValue;
}

export interface WarPivotGridStreamSource {
  subscribe(handler: (message: WarPivotGridStreamMessage) => void): () => void;
  flushInterval?: number;
  maxBatchSize?: number;
  maxBuffer?: number;
  overflowPolicy?: 'drop-oldest' | 'drop-newest' | 'coalesce';
}

/** The state a server receives with every request. */
export interface WarPivotGridServerQuery {
  version: number;
  filters: WarPivotGridFilterState;
  sorts: WarPivotGridSortState;
  rows: readonly string[];
  columns: readonly string[];
}

export interface WarPivotGridMemberRequest {
  fieldId: string;
  search: string;
  offset: number;
  limit: number;
  contextFilters: WarPivotGridFilterState;
}

export interface WarPivotGridServerCapabilities {
  filterTypes?: readonly string[];
  sort?: boolean;
  /** Offer unsupported filter types anyway and apply them in the browser. */
  clientFallback?: boolean;
}

export interface WarPivotGridDataSource {
  /** `server` hands filtering and sorting to `query`. */
  mode?: 'client' | 'server';
  query?: (
    state: WarPivotGridServerQuery,
    context: { signal: AbortSignal },
  ) => Promise<readonly WarPivotGridRecord[]>;
  fetchMembers?: (
    request: WarPivotGridMemberRequest,
  ) => Promise<readonly { key: string; label: string; value: unknown }[]>;
  capabilities?: WarPivotGridServerCapabilities;
  data?: readonly WarPivotGridRecord[];
  load?: (
    signal: AbortSignal,
    params: unknown,
  ) => Promise<readonly WarPivotGridRecord[]>;
  params?: unknown;
  stream?: WarPivotGridStreamSource;
  provider?: PivotProvider | CubeProvider;
  cube?: string;
}

export interface WarPivotGridPreserveState {
  expansion?: boolean;
  filters?: boolean;
  sort?: boolean;
}

