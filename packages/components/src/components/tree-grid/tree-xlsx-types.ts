// ------------------------------------------------------------------ xlsx

export interface TreeXlsxStyle {
  bold?: boolean;
  italic?: boolean;
  fontColor?: string;
  fill?: string;
  numFmt?: string;
  indent?: number;
  align?: 'left' | 'center' | 'right';
  wrap?: boolean;
}

export interface TreeXlsxCell {
  v: unknown;
  /** 'n' number, 's' string, 'b' boolean, 'd' date, 'f' formula. */
  t?: 'n' | 's' | 'b' | 'd' | 'f';
  style?: TreeXlsxStyle;
  /** Cached result for a formula cell. */
  cached?: unknown;
}

export interface TreeXlsxRow {
  cells: TreeXlsxCell[];
  outline?: number;
  hidden?: boolean;
  collapsed?: boolean;
  style?: TreeXlsxStyle;
}

export interface TreeXlsxSheet {
  name: string;
  rows: TreeXlsxRow[];
  widths?: number[];
  freezeHeader?: boolean;
  summaryBelow?: boolean;
  outline?: boolean;
}


export const XLSX_MAX_ROWS = 1048576;

export const XLSX_MAX_CELL = 32767;
