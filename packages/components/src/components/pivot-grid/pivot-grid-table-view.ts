import type { PivotHeaderCell } from './pivot-view.js';
import type { WarPivotGridResult } from './pivot-engine.js';
import type { PivotGridHost } from './pivot-grid-host.js';
import type { Col, RowItem } from './pivot-grid-row-columns.js';

/** The visible window of a pivot table: its rows, columns and header options, shared by the table renderers. */
export interface TableView {
  result: WarPivotGridResult;
  allCols: Col[];
  allRows: RowItem[];
  win: ReturnType<PivotGridHost['windows']>;
  cols: Col[];
  rows: RowItem[];
  depth: number;
  opts: ReturnType<PivotGridHost['viewOptions']>;
  K: number;
  frozen: number;
  captions: string[];
}
