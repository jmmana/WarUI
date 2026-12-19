import type { WarTreeGrid } from '../../war-tree-grid.js';
import { resolveCsvLayout } from './importing-csv-layout.js';
import {
  parseCsvRow,
  resolveCsvIndent,
  updateCsvLevelRow,
  updateCsvPathRow,
  type CsvState,
} from './importing-csv-rows.js';
import type { TreeImportOptions } from './importing-types.js';

/** Turns CSV text into import records, raw rows and parse issues. */
export function parseCsvRecords(
  grid: WarTreeGrid,
  text: string,
  o: TreeImportOptions,
) {
  const { delimiter, table, layout } = resolveCsvLayout(grid, text, o);
  const { header, hasHeader, mode } = layout;
  const state: CsvState = {
    records: [],
    raws: [],
    issues: [],
    stack: [],
    created: new Set<string>(),
    prevLevel: -1,
  };
  table.forEach((cells, i) => {
    const line = i + 1 + (hasHeader ? 1 : 0);
    if (cells.length === 1 && cells[0] === '') return;
    if (cells.length !== header.length)
      state.issues.push({
        line,
        field: '',
        value: cells.length,
        code: 'field-count',
        message: `expected ${header.length} fields, found ${cells.length}`,
      });
    const row = parseCsvRow(cells, layout, line);
    if (mode === 'indent') resolveCsvIndent(row, layout);
    if (mode === 'level' || mode === 'indent') {
      updateCsvLevelRow(row, state, o);
      return;
    }
    if (mode === 'path') {
      updateCsvPathRow(row, layout, state);
      return;
    }
    state.records.push({
      line,
      ...(row.id ? { id: row.id } : {}),
      parentId: row.parent ?? null,
      data: row.data,
    });
    state.raws.push(row.rawRow);
  });
  const { records, raws, issues } = state;
  return { records, raws, delimiter, mode, issues };
}
