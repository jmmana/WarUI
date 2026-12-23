import { keyColumn, keyRow } from '@warlockcode/warui-core/spreadsheet/address';
import type { SpreadsheetSession } from './spreadsheet-session.js';

/** Computes the count and sum of the stored cells inside the selection. */
export function computeSelectionStatistics(session: SpreadsheetSession): {
  count: number;
  numbers: number;
  sum: number;
} {
  const r = session.range;
  let count = 0;
  let numbers = 0;
  let sum = 0;
  for (const key of session.sheet.cells.keys()) {
    const row = keyRow(key);
    const column = keyColumn(key);
    if (row < r.top || row > r.bottom) continue;
    if (column < r.left || column > r.right) continue;
    const value = session.value(row, column);
    if (value === null) continue;
    count++;
    if (typeof value === 'number') {
      numbers++;
      sum += value;
    }
  }
  return { count, numbers, sum };
}
