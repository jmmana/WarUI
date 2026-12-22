/** The plain JSON value of a spreadsheet, and the cells of its in-memory form. */

export type WarCellValue = string | number | boolean;

export type WarNumberFormat =
  'general' | 'number' | 'currency' | 'percent' | 'date' | 'text';

export interface WarCellStyle {
  readonly bold?: boolean;
  readonly italic?: boolean;
  readonly color?: string;
  readonly background?: string;
  readonly align?: 'left' | 'center' | 'right';
  readonly wrap?: boolean;
  /** Sides with a border, any of `t`, `r`, `b`, `l`. */
  readonly border?: string;
  readonly format?: WarNumberFormat;
  readonly decimals?: number;
  /** ISO 4217 code for the currency format. */
  readonly currency?: string;
}

export interface WarSheetCell {
  /** A typed value. Dates are serial day numbers with the `date` format. */
  readonly v?: WarCellValue;
  /** A formula with its `=`, English names, `,` between arguments. */
  readonly f?: string;
  readonly s?: WarCellStyle;
  /** A comment. The application shows it through the `comment` slot. */
  readonly note?: string;
  /** True keeps the cell read-only; false leaves it open on a protected sheet. */
  readonly locked?: boolean;
}

export type WarRuleTest =
  | 'greater'
  | 'less'
  | 'between'
  | 'equal'
  | 'notEqual'
  | 'contains'
  | 'empty'
  | 'notEmpty';

export interface WarConditionalFormat {
  readonly range: string;
  readonly when: WarRuleTest;
  readonly value?: WarCellValue;
  readonly to?: WarCellValue;
  readonly style: Pick<
    WarCellStyle,
    'bold' | 'italic' | 'color' | 'background'
  >;
}

export interface WarValidationRule {
  readonly range: string;
  readonly type: 'list' | 'number' | 'integer' | 'date' | 'textLength';
  /** Allowed values of a `list` rule. */
  readonly options?: readonly string[];
  readonly min?: number;
  readonly max?: number;
  /** Shown when an entry is rejected. */
  readonly message?: string;
}

export interface WarRangeFilter {
  /** The block with its header row. */
  readonly range: string;
  /** Accepted texts by column letters. */
  readonly columns: Readonly<Record<string, readonly string[]>>;
}

export interface WarSheetData {
  readonly name: string;
  /** Number of rows and columns shown (at least 1). */
  readonly rows?: number;
  readonly columns?: number;
  /** Cells by address (`B3`). A bare value or `=formula` is a shorthand. */
  readonly cells?: Readonly<Record<string, WarSheetCell | WarCellValue>>;
  /** Widths in pixels by column letters. */
  readonly columnWidths?: Readonly<Record<string, number>>;
  /** Heights in pixels by row number. */
  readonly rowHeights?: Readonly<Record<string, number>>;
  readonly hiddenColumns?: readonly string[];
  readonly hiddenRows?: readonly number[];
  readonly frozenRows?: number;
  readonly frozenColumns?: number;
  readonly merges?: readonly string[];
  readonly conditionalFormats?: readonly WarConditionalFormat[];
  readonly validations?: readonly WarValidationRule[];
  readonly filter?: WarRangeFilter;
  readonly protected?: boolean;
}

export interface WarWorkbook {
  readonly sheets: readonly WarSheetData[];
  readonly activeSheet?: number;
}

/** The layout and rules of a sheet: replaced as a whole, never changed in place. */
export interface SheetMeta {
  readonly rows: number;
  readonly columns: number;
  readonly widths: Readonly<Record<number, number>>;
  readonly heights: Readonly<Record<number, number>>;
  readonly hiddenColumns: readonly number[];
  readonly hiddenRows: readonly number[];
  readonly frozenRows: number;
  readonly frozenColumns: number;
  readonly merges: readonly string[];
  readonly conditionalFormats: readonly WarConditionalFormat[];
  readonly validations: readonly WarValidationRule[];
  readonly filter?: WarRangeFilter;
  readonly protected: boolean;
}

export interface SheetState {
  /** Stable identity, used by the calculation engine. */
  readonly id: number;
  name: string;
  meta: SheetMeta;
  /** Cells by numeric key. */
  readonly cells: Map<number, WarSheetCell>;
}

export interface BookState {
  sheets: SheetState[];
}
