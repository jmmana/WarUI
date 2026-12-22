import type {
  WarCellValue,
  WarSheetCell,
  WarWorkbook,
} from '@warlockcode/warui-core/spreadsheet/model';

export type {
  WarCellStyle,
  WarCellValue,
  WarConditionalFormat,
  WarNumberFormat,
  WarRangeFilter,
  WarRuleTest,
  WarSheetCell,
  WarSheetData,
  WarValidationRule,
  WarWorkbook,
} from '@warlockcode/warui-core/spreadsheet/model';
import type { WarXlsxUnsupported } from '@warlockcode/warui-core/spreadsheet/xlsx-import';

export type {
  WarXlsxFeature,
  WarXlsxUnsupported,
} from '@warlockcode/warui-core/spreadsheet/xlsx-import';

/** What an imported file holds that the spreadsheet cannot keep. */
export interface WarSpreadsheetImportWarningDetail {
  readonly fileName: string;
  readonly unsupported: readonly WarXlsxUnsupported[];
}

export interface WarSpreadsheetCellChange {
  readonly sheet: string;
  readonly cell: string;
  readonly previous?: WarSheetCell;
  readonly value?: WarSheetCell;
}

export type WarSpreadsheetChangeReason =
  | 'edit'
  | 'clear'
  | 'paste'
  | 'fill'
  | 'format'
  | 'structure'
  | 'sheet'
  | 'sort'
  | 'filter'
  | 'rules'
  | 'layout'
  | 'import'
  | 'undo'
  | 'redo';

export interface WarSpreadsheetChangeDetail {
  readonly reason: WarSpreadsheetChangeReason;
  /** Cells that changed. Built when read. */
  readonly changes: readonly WarSpreadsheetCellChange[];
  /** The whole workbook after the change. Built when read. */
  readonly value: WarWorkbook;
}

export interface WarSpreadsheetSelectionDetail {
  readonly sheet: string;
  /** The active cell, such as `B3`. */
  readonly cell: string;
  /** The selected block, such as `B3:D9`. */
  readonly range: string;
  /** The computed value of the active cell; an error is its code. */
  readonly value: WarCellValue | null;
  readonly formula?: string;
  readonly note?: string;
}
