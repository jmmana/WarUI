/**
 * GRID-A20-F20, F21 and F24: the parser-neutral table that every import
 * format (CSV, JSON, XLSX or a registered parser) hands to mapping and
 * validation. CSV cells are strings; JSON and XLSX keep native types.
 */
export type ImportCell = string | number | boolean | Date | null;

export interface ImportTable {
  readonly headers: readonly string[];
  readonly rows: readonly (readonly ImportCell[])[];
  /** 1-based source position (text line or sheet row) of each row, for error context. */
  readonly sourceLines: readonly number[];
}
