import type { WarTreeGrid } from '../../war-tree-grid.js';
import { treeCsvParse, treeDetectDelimiter } from '../../tree-io-core.js';
import type { TreeImportOptions } from './importing-types.js';

type CsvLeaves = ReturnType<WarTreeGrid['colsUi']['cols']['leaves']>;

export interface CsvLayout {
  header: string[];
  kind: string[];
  fields: string[];
  mode: NonNullable<TreeImportOptions['hierarchyMode']>;
  sep: string;
  treeField: string;
  unit: number;
  hasHeader: boolean;
}

/** Classifies every header cell as id, parent, level, path or data. */
function getCsvHeaderKinds(header: string[], o: TreeImportOptions): string[] {
  const idName = o.idField ?? 'id';
  const idHeaders = new Set([idName, 'ID', 'Id', 'id']);
  const parentHeaders = new Set([
    o.parentIdField ?? 'parentId',
    'Parent ID',
    'parentId',
    'Parent Id',
  ]);
  const levelHeaders = new Set([o.levelColumnHeader ?? 'Level', 'level']);
  const pathHeaders = new Set(['Path', 'path']);
  const kind = header.map((h) => {
    if (idHeaders.has(h)) return 'id';
    if (parentHeaders.has(h)) return 'parent';
    if (levelHeaders.has(h)) return 'level';
    if (pathHeaders.has(h)) return 'path';
    return 'data';
  });
  return kind;
}

/** Maps every header cell to a grid field. */
function resolveCsvFields(
  header: string[],
  o: TreeImportOptions,
  leaves: CsvLeaves,
): string[] {
  return header.map((h) => {
    const mapped = o.columnMap?.[h];
    if (mapped) return mapped;
    const leaf = leaves.find(
      (l) =>
        l.field === h ||
        l.field.toLowerCase() === h.toLowerCase() ||
        l.def.header === h ||
        l.def.exportHeader === h,
    );
    return leaf?.field ?? h;
  });
}

/** Picks the hierarchy mode from the options or the header kinds. */
function resolveCsvMode(
  o: TreeImportOptions,
  kind: string[],
): CsvLayout['mode'] {
  const mode =
    o.hierarchyMode ??
    (kind.includes('parent')
      ? 'parentId'
      : kind.includes('level')
        ? 'level'
        : kind.includes('path')
          ? 'path'
          : 'indent');
  return mode;
}

/** Measures the indent unit of the tree column in indent mode. */
function measureCsvIndent(
  table: string[][],
  fields: string[],
  treeField: string,
  mode: CsvLayout['mode'],
  o: TreeImportOptions,
): number {
  let unit = o.indentString?.length ?? 0;
  if (mode === 'indent' && !unit) {
    for (const row of table) {
      const col = fields.indexOf(treeField);
      const lead = /^ +/.exec(row[col >= 0 ? col : 0] ?? '')?.[0].length ?? 0;
      if (lead && (!unit || lead < unit)) unit = lead;
    }
    unit ||= 2;
  }
  return unit;
}

/** Reads the CSV table and resolves how its columns map onto the grid. */
export function resolveCsvLayout(
  grid: WarTreeGrid,
  text: string,
  o: TreeImportOptions,
): { delimiter: string; table: string[][]; layout: CsvLayout } {
  const delimiter =
    !o.delimiter || o.delimiter === 'auto'
      ? treeDetectDelimiter(text)
      : o.delimiter;
  const table = treeCsvParse(text, delimiter);
  const hasHeader = o.hasHeader !== false;
  const leaves = grid.colsUi.cols.leaves(true);
  const treeLeaf =
    leaves.find((l) => l.id === grid.treeField) ?? leaves[0];
  const header = hasHeader
    ? (table.shift() ?? [])
    : leaves.map((l) => l.field);
  const kind = getCsvHeaderKinds(header, o);
  const fields = resolveCsvFields(header, o, leaves);
  const mode = resolveCsvMode(o, kind);
  const sep = o.pathSeparator ?? '/';
  const treeField = treeLeaf?.field ?? fields[0] ?? 'name';
  const unit = measureCsvIndent(table, fields, treeField, mode, o);
  const layout = { header, kind, fields, mode, sep, treeField, unit, hasHeader };
  return { delimiter, table, layout };
}
