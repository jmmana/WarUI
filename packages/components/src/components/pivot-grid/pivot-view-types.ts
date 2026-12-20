import type { PivotAxisNode } from './pivot-engine.js';
import { mergeCells } from './pivot-view-merge.js';

export type WarPivotGridLayoutForm = 'compact' | 'outline' | 'tabular';

export type WarPivotGridTotalPlacement = 'top' | 'bottom' | 'none';

export type WarPivotGridViewMode = 'pivot' | 'flat';

export type WarPivotGridAutoSize = 'none' | 'content' | 'header' | 'both';


/** Per-field layout options. */
export interface WarPivotGridFieldOption {
  layoutForm?: WarPivotGridLayoutForm;
  repeatItemLabels?: boolean;
  subtotals?: WarPivotGridTotalPlacement;
}


export interface PivotViewOptions {
  form: WarPivotGridLayoutForm;
  rowFields: readonly string[];
  fieldOptions: Readonly<Record<string, WarPivotGridFieldOption>>;
  subtotals: WarPivotGridTotalPlacement | undefined;
  grandTotal: WarPivotGridTotalPlacement;
  repeatLabels: boolean;
  mergeCells: boolean;
  subtotalLabel: string;
  grandLabel: string;
  isExpanded: (path: readonly string[]) => boolean;
  /** Suppression predicate: true when the member has no data. */
  isEmpty?: (node: PivotAxisNode) => boolean;
}


/** One cell of the row header area. */
export interface PivotHeaderCell {
  node: PivotAxisNode | undefined;
  text: string;
  /** Rows covered when cells are merged; 0 hides the cell. */
  rowspan: number;
  colspan: number;
  depth: number;
  toggle: boolean;
  blank: boolean;
}


export interface PivotRowLine {
  node: PivotAxisNode;
  /** `parent` rows carry a label but no values. */
  kind: 'leaf' | 'subtotal' | 'parent' | 'grand';
  values: boolean;
  /** Full-height cells, one per row-header column. */
  cells: PivotHeaderCell[];
  /** Ancestor members by column, for merging. */
  trail: (PivotAxisNode | undefined)[];
  depth: number;
}
