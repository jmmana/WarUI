import {
  treeText,
  type TreeImportIssue,
  type TreeImportRow,
} from '../../tree-io-core.js';
import type { CsvLayout } from './importing-csv-layout.js';
import { treeSplitPath } from './importing-paths.js';
import type { TreeImportOptions } from './importing-types.js';

export interface CsvState {
  records: TreeImportRow[];
  raws: Record<string, string>[];
  issues: TreeImportIssue[];
  stack: { id: string; level: number }[];
  created: Set<string>;
  prevLevel: number;
}

export interface CsvRow {
  line: number;
  data: Record<string, unknown>;
  rawRow: Record<string, string>;
  id?: string | undefined;
  parent?: string | null | undefined;
  level?: number | undefined;
  path?: string[] | undefined;
}

/** Splits one CSV row into data, raw cells and the hierarchy columns. */
export function parseCsvRow(
  cells: string[],
  layout: CsvLayout,
  line: number,
): CsvRow {
  const { header, kind, fields, sep } = layout;
  const row: CsvRow = { line, data: {}, rawRow: {} };
  header.forEach((h, k) => {
    const v = cells[k] ?? '';
    row.rawRow[h] = v;
    if (kind[k] === 'id') row.id = v === '' ? undefined : v;
    else if (kind[k] === 'parent') row.parent = v === '' ? null : v;
    else if (kind[k] === 'level') row.level = Number.parseInt(v, 10);
    else if (kind[k] === 'path') row.path = treeSplitPath(v, sep);
    else row.data[fields[k]!] = v;
  });
  return row;
}

/** Derives the level of a row from the leading spaces or tabs of its tree cell. */
export function resolveCsvIndent(row: CsvRow, layout: CsvLayout): void {
  const { data } = row;
  const { treeField, unit } = layout;
    const text = treeText(data[treeField]);
    const lead = /^[ \t]*/.exec(text)![0];
    const tabs = (lead.match(/\t/g) ?? []).length;
    row.level = tabs + Math.floor(lead.replace(/\t/g, '').length / unit);
    data[treeField] = text.trim();
}

/** Appends a row of level or indent mode, linked to its parent on the stack. */
export function updateCsvLevelRow(
  row: CsvRow,
  state: CsvState,
  o: TreeImportOptions,
): void {
  const { line, data, rawRow, id, level } = row;
  const { records, raws, issues, stack } = state;
  const lv = level ?? 0;
  if (Number.isNaN(lv) || lv < 0 || lv > state.prevLevel + 1) {
    issues.push({
      line,
      field: o.levelColumnHeader ?? 'Level',
      value: level,
      code: 'level-jump',
      message: `level ${lv} jumps from ${state.prevLevel}`,
    });
    return;
  }
  while (stack.length && stack[stack.length - 1]!.level >= lv)
    stack.pop();
  const rowId = id ?? `row-${line}`;
  records.push({
    line,
    id: rowId,
    parentId: stack[stack.length - 1]?.id ?? null,
    data,
  });
  raws.push(rawRow);
  stack.push({ id: rowId, level: lv });
  state.prevLevel = lv;
  return;
}

/** Adds or updates the leaf row of a path, merging into an existing row. */
function addCsvPathLeaf(
  row: CsvRow,
  layout: CsvLayout,
  state: CsvState,
  key: string,
  parentKey: string | null,
  seg: string,
): void {
  const { line, data, rawRow, id } = row;
  const { treeField } = layout;
  const { records, raws, created } = state;
  created.add(key);
  const existing = records.find((r) => r.id === key);
  if (existing) Object.assign(existing.data, { ...data, [treeField]: seg });
  else {
    records.push({
      line,
      id: id ?? key,
      parentId: parentKey,
      data: { ...data, [treeField]: seg },
    });
    raws.push(rawRow);
  }
}

/** Appends a row of path mode, creating the missing ancestor rows. */
export function updateCsvPathRow(
  row: CsvRow,
  layout: CsvLayout,
  state: CsvState,
): void {
  const { line, data, rawRow, id, path } = row;
  const { treeField } = layout;
  const { records, raws, issues, created } = state;
  const segs = path ?? [];
  if (!segs.length) {
    issues.push({
      line,
      field: 'Path',
      value: '',
      code: 'empty-path',
      message: 'path is empty',
    });
    return;
  }
  let parentKey: string | null = null;
  segs.forEach((seg, d) => {
    const key = segs.slice(0, d + 1).join('\u0000');
    if (d < segs.length - 1) {
      if (!created.has(key)) {
        created.add(key);
        records.push({
          line,
          id: key,
          parentId: parentKey,
          data: { [treeField]: seg },
        });
        raws.push({});
      }
    } else {
      addCsvPathLeaf(row, layout, state, key, parentKey, seg);
    }
    parentKey = key;
  });
}
