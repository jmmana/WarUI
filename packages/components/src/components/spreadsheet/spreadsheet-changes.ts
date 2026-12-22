import {
  formatAddress,
  keyColumn,
  keyRow,
} from '@warlockcode/warui-core/spreadsheet/address';
import type { WarWorkbook } from '@warlockcode/warui-core/spreadsheet/model';
import type { SheetOperation } from '@warlockcode/warui-core/spreadsheet/operations';
import type {
  WarSpreadsheetCellChange,
  WarSpreadsheetChangeDetail,
  WarSpreadsheetChangeReason,
} from './spreadsheet-types.js';

/** Pairs each cell operation with what it replaced. */
function cellChanges(
  operations: readonly SheetOperation[],
  inverse: readonly SheetOperation[],
): WarSpreadsheetCellChange[] {
  const out: WarSpreadsheetCellChange[] = [];
  operations.forEach((op, i) => {
    const before = inverse[inverse.length - 1 - i]!;
    if (op.type !== 'cell' || before.type !== 'cell') return;
    out.push({
      sheet: op.sheet.name,
      cell: formatAddress(keyRow(op.key), keyColumn(op.key)),
      ...(before.cell && { previous: before.cell }),
      ...(op.cell && { value: op.cell }),
    });
  });
  return out;
}

/** The detail of `war-change`; the lists are built only when read. */
export function changeDetail(
  reason: WarSpreadsheetChangeReason,
  operations: readonly SheetOperation[],
  inverse: readonly SheetOperation[],
  workbook: () => WarWorkbook,
): WarSpreadsheetChangeDetail {
  let changes: WarSpreadsheetCellChange[] | undefined;
  let value: WarWorkbook | undefined;
  return {
    reason,
    get changes() {
      return (changes ??= cellChanges(operations, inverse));
    },
    get value() {
      return (value ??= workbook());
    },
  };
}
