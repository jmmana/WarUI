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
  /**
   * Optional per-column grid column ids supplied by the source itself (the
   * schema-wrapped JSON export). Used as the automatic mapping; an explicit
   * `mapping` option still overrides it.
   */
  readonly columnIds?: readonly (string | null)[];
}
