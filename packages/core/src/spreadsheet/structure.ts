/** Inserting and deleting rows and columns, and adding, renaming and moving sheets. */
import {
  cellKey,
  formatRect,
  keyColumn,
  keyRow,
  maxSheetColumns,
  maxSheetRows,
  parseRect,
  type CellRect,
} from './address.js';
import type {
  BookState,
  SheetMeta,
  SheetState,
  WarSheetCell,
} from './model.js';
import type { SheetOperation } from './operations.js';
import {
  adjustReferences,
  movedIndex,
  movedSpan,
  renameSheetReferences,
  type StructureChange,
} from './references.js';
import { createSheet, freeSheetName } from './workbook.js';

function movedRange(
  range: string,
  change: StructureChange,
): string | undefined {
  const r = parseRect(range);
  if (!r) return range;
  const rows = change.axis === 'row';
  const span = movedSpan(
    rows ? r.top : r.left,
    rows ? r.bottom : r.right,
    change,
  );
  if (!span) return undefined;
  const next: CellRect = rows
    ? { ...r, top: span[0], bottom: span[1] }
    : { ...r, left: span[0], right: span[1] };
  return formatRect(next);
}

const movedRules = <T extends { readonly range: string }>(
  rules: readonly T[],
  change: StructureChange,
): T[] =>
  rules.flatMap((rule) => {
    const range = movedRange(rule.range, change);
    return range ? [{ ...rule, range }] : [];
  });

function movedSizes(
  sizes: Readonly<Record<number, number>>,
  change: StructureChange,
): Record<number, number> {
  const out: Record<number, number> = {};
  for (const [key, size] of Object.entries(sizes)) {
    const at = movedIndex(Number(key), change);
    if (at !== undefined) out[at] = size;
  }
  return out;
}

const movedList = (list: readonly number[], change: StructureChange) =>
  list.flatMap((i) => movedIndex(i, change) ?? []);

function movedMeta(
  meta: SheetMeta,
  change: StructureChange,
): Partial<SheetMeta> {
  const rows = change.axis === 'row';
  const delta = change.kind === 'insert' ? change.count : -change.count;
  const frozen = rows ? meta.frozenRows : meta.frozenColumns;
  const nextFrozen =
    change.at < frozen ? Math.max(change.at, frozen + delta) : frozen;
  return {
    ...(rows
      ? {
          rows: Math.max(1, meta.rows + delta),
          frozenRows: nextFrozen,
          heights: movedSizes(meta.heights, change),
          hiddenRows: movedList(meta.hiddenRows, change),
        }
      : {
          columns: Math.max(1, meta.columns + delta),
          frozenColumns: nextFrozen,
          widths: movedSizes(meta.widths, change),
          hiddenColumns: movedList(meta.hiddenColumns, change),
        }),
    merges: meta.merges.flatMap((m) => movedRange(m, change) ?? []),
    conditionalFormats: movedRules(meta.conditionalFormats, change),
    validations: movedRules(meta.validations, change),
    filter: undefined,
  };
}

/** Where a cell goes, or undefined when its row or column is deleted. */
function movedKey(key: number, change: StructureChange): number | undefined {
  const row = keyRow(key);
  const column = keyColumn(key);
  const at = movedIndex(change.axis === 'row' ? row : column, change);
  if (at === undefined) return undefined;
  return change.axis === 'row' ? cellKey(at, column) : cellKey(row, at);
}

function rewritten(
  cell: WarSheetCell,
  change: StructureChange,
  targets: (name: string | undefined) => boolean,
): WarSheetCell {
  if (cell.f === undefined) return cell;
  const f = adjustReferences(cell.f, change, targets);
  return f === cell.f ? cell : { ...cell, f };
}

/** Moves the cells of the changed sheet and fixes the formulas of every sheet. */
export function changeStructure(
  book: BookState,
  sheet: SheetState,
  change: StructureChange,
): SheetOperation[] {
  const size = change.axis === 'row' ? sheet.meta.rows : sheet.meta.columns;
  const max = change.axis === 'row' ? maxSheetRows : maxSheetColumns;
  if (change.kind === 'insert' && size + change.count > max) return [];
  if (change.kind === 'delete' && change.count >= size) return [];
  const removed: SheetOperation[] = [];
  const written: SheetOperation[] = [];
  for (const each of book.sheets) {
    const same = each === sheet;
    const targets = (name: string | undefined) =>
      name === undefined
        ? same
        : name.toLowerCase() === sheet.name.toLowerCase();
    for (const [key, cell] of each.cells) {
      const next = rewritten(cell, change, targets);
      const to = same ? movedKey(key, change) : key;
      if (to === key && next === cell) continue;
      if (to !== key)
        removed.push({ type: 'cell', sheet: each, key, cell: undefined });
      if (to !== undefined)
        written.push({ type: 'cell', sheet: each, key: to, cell: next });
    }
  }
  return [
    ...removed,
    ...written,
    { type: 'meta', sheet, meta: movedMeta(sheet.meta, change) },
  ];
}

export function addSheet(book: BookState, name?: string): SheetOperation[] {
  const sheet = createSheet({
    name: freeSheetName(book, name ?? `Sheet${book.sheets.length + 1}`),
  });
  return [{ type: 'sheets', sheets: [...book.sheets, sheet] }];
}

export function removeSheet(
  book: BookState,
  sheet: SheetState,
): SheetOperation[] {
  if (book.sheets.length < 2) return [];
  return [{ type: 'sheets', sheets: book.sheets.filter((s) => s !== sheet) }];
}

export function moveSheet(
  book: BookState,
  sheet: SheetState,
  to: number,
): SheetOperation[] {
  const sheets = book.sheets.filter((s) => s !== sheet);
  sheets.splice(Math.max(0, Math.min(to, sheets.length)), 0, sheet);
  return sheets.every((s, i) => s === book.sheets[i])
    ? []
    : [{ type: 'sheets', sheets }];
}

/** Renames a sheet and the references to it. */
export function renameSheet(
  book: BookState,
  sheet: SheetState,
  wanted: string,
): SheetOperation[] {
  const name = freeSheetName(book, wanted, sheet);
  if (name === sheet.name) return [];
  const out: SheetOperation[] = [{ type: 'name', sheet, name }];
  for (const each of book.sheets)
    for (const [key, cell] of each.cells) {
      if (cell.f === undefined) continue;
      const f = renameSheetReferences(cell.f, sheet.name, name);
      if (f !== cell.f)
        out.push({ type: 'cell', sheet: each, key, cell: { ...cell, f } });
    }
  return out;
}
