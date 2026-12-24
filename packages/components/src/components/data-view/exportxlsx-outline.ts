/** Group header rows and outline levels for a grouped workbook. */
import { rowItems, type ExportTable } from './exportdata-csv.js';
import { formatJsonText } from './exportjsontext.js';
import {
  handleSteps,
  STEP_ROWS,
  type WarDataViewSteps,
} from './exportsteps.js';

export interface WarDataViewOutlineRow {
  cells: unknown[];
  level: number;
  isGroup?: boolean;
}

/** An outline has seven levels below the first. */
const MAX_LEVELS = 7;

/** The value a row is grouped under, from its cell or from the row object. */
function getGroupText(
  table: ExportTable,
  row: unknown[],
  field: string,
): string {
  const at = table.columns.findIndex((column) => column.field === field);
  const value = (at >= 0 ? row[at] : rowItems.get(row)?.[field]) ?? '';
  if (typeof value === 'object') return formatJsonText(value).content;
  return (value as { toString(): string }).toString();
}

/** Adds one level of groups, or the rows themselves below the last one. */
function* createLevelSteps(
  table: ExportTable,
  rows: unknown[][],
  fields: string[],
  level: number,
  out: WarDataViewOutlineRow[],
): WarDataViewSteps<void> {
  const field = fields[level];
  if (field === undefined) {
    for (const cells of rows) {
      out.push({ cells, level });
      if (out.length % STEP_ROWS === 0) yield;
    }
    return;
  }
  const groups = new Map<string, unknown[][]>();
  for (const row of rows) {
    const text = getGroupText(table, row, field);
    const group = groups.get(text);
    if (group) group.push(row);
    else groups.set(text, [row]);
  }
  for (const [text, group] of groups) {
    out.push({ cells: [`${text} (${group.length})`], level, isGroup: true });
    yield* createLevelSteps(table, group, fields, level + 1, out);
  }
}

/** The rows of the sheet, a few at a time; without grouping, the table as it is. */
export function* createOutlineSteps(
  table: ExportTable,
  groupBy: string[] = [],
): WarDataViewSteps<WarDataViewOutlineRow[]> {
  const out: WarDataViewOutlineRow[] = [];
  yield* createLevelSteps(
    table,
    table.rows,
    groupBy.slice(0, MAX_LEVELS),
    0,
    out,
  );
  return out;
}

/** The rows of the sheet at once. */
export const getOutlineRows = (
  table: ExportTable,
  groupBy?: string[],
): WarDataViewOutlineRow[] => handleSteps(createOutlineSteps(table, groupBy));
