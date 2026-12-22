/** Data shapes of the ER tables. */
export interface ErColumn {
  id: string;
  name: string;
  type: string;
  pk?: boolean;
  fk?: boolean;
  unique?: boolean;
  nullable?: boolean;
}

export interface ErTable {
  id: string;
  name: string;
  x: number;
  y: number;
  width?: number;
  columns: ErColumn[];
}

/** How `war-diagram` draws its ER tables (`tableOptions`). */
export interface DiagramTableOptions {
  collapsedColumns?: number;
  colors?: Record<string, string>;
  autoColors?: boolean;
  notes?: string[];
  flowLegend?: boolean | string;
}
