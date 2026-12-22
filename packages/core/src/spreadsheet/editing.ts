/** Operations that change the content and look of cells. */
import { fillSeries } from '../grid/fill-series.js';
import {
  cellKey,
  formatRect,
  keyColumn,
  keyRow,
  parseRect,
  rectContains,
  rectsTouch,
  type CellPoint,
  type CellRect,
} from './address.js';
import type { SheetState, WarCellStyle, WarSheetCell } from './model.js';
import type { SheetOperation } from './operations.js';
import { shiftReferences } from './references.js';
import { normalizeCell } from './workbook.js';

/** Whether a cell refuses edits: locked, or on a protected sheet and not opened. */
export function isLocked(
  sheet: SheetState,
  row: number,
  column: number,
): boolean {
  const locked = sheet.cells.get(cellKey(row, column))?.locked;
  return locked === true || (sheet.meta.protected && locked !== false);
}

export const setCell = (
  sheet: SheetState,
  row: number,
  column: number,
  cell: WarSheetCell | undefined,
): SheetOperation => ({
  type: 'cell',
  sheet,
  key: cellKey(row, column),
  cell: normalizeCell(cell),
});

/** The new content of a cell that keeps its style, comment and lock. */
export function withContent(
  old: WarSheetCell | undefined,
  next: Pick<WarSheetCell, 'v' | 'f' | 's'>,
): WarSheetCell {
  const { s, note, locked } = old ?? {};
  return {
    ...(next.f !== undefined ? { f: next.f } : { v: next.v }),
    s: next.s ? { ...s, ...next.s } : s,
    ...(note !== undefined && { note }),
    ...(locked !== undefined && { locked }),
  };
}

/** Runs `run` for every cell of a block, inside the sheet. */
export function eachCell(
  sheet: SheetState,
  rect: CellRect,
  run: (row: number, column: number) => void,
): void {
  const bottom = Math.min(rect.bottom, sheet.meta.rows - 1);
  const right = Math.min(rect.right, sheet.meta.columns - 1);
  for (let row = rect.top; row <= bottom; row++)
    for (let column = rect.left; column <= right; column++) run(row, column);
}

/** Empties the content of the unlocked cells of a block; styles stay. */
export function clearRange(
  sheet: SheetState,
  rect: CellRect,
): SheetOperation[] {
  const out: SheetOperation[] = [];
  for (const [key, cell] of sheet.cells) {
    const row = keyRow(key);
    const column = keyColumn(key);
    if (cell.v === undefined && cell.f === undefined) continue;
    if (rectContains(rect, row, column) && !isLocked(sheet, row, column))
      out.push(setCell(sheet, row, column, withContent(cell, {})));
  }
  return out;
}

/** Merges a style patch into every cell; `undefined` values remove a property. */
export function styleRange(
  sheet: SheetState,
  rect: CellRect,
  patch: (row: number, column: number) => Partial<WarCellStyle>,
): SheetOperation[] {
  const out: SheetOperation[] = [];
  eachCell(sheet, rect, (row, column) => {
    const cell = sheet.cells.get(cellKey(row, column));
    const style = Object.fromEntries(
      Object.entries({ ...cell?.s, ...patch(row, column) }).filter(
        ([, v]) => v !== undefined && v !== false && v !== '',
      ),
    ) as WarCellStyle;
    out.push(setCell(sheet, row, column, { ...cell, s: style }));
  });
  return out;
}

/** The content of a copied cell, moved: formulas keep their relative references. */
export function movedContent(
  cell: WarSheetCell | undefined,
  rows: number,
  columns: number,
): WarSheetCell | undefined {
  if (cell?.f === undefined) return cell;
  return { ...cell, f: shiftReferences(cell.f, rows, columns) };
}

interface Line {
  readonly seed: readonly (WarSheetCell | undefined)[];
  readonly from: readonly CellPoint[];
}

/** The cells a fill writes into one column or row, continuing a series. */
function fillLine(
  sheet: SheetState,
  { seed, from }: Line,
  targets: readonly CellPoint[],
  reverse: boolean,
): SheetOperation[] {
  const values = seed.map((c) => (c?.f === undefined ? c?.v : undefined));
  const series =
    values.every((v) => typeof v === 'number' || typeof v === 'string') &&
    (seed.length > 1 || typeof values[0] === 'string')
      ? fillSeries(
          values as (string | number)[],
          targets.length,
          'series',
          reverse,
        )
      : undefined;
  return targets.flatMap((to, i) => {
    if (isLocked(sheet, to.row, to.column)) return [];
    const n = seed.length;
    const at = reverse ? n - 1 - (i % n) : i % n;
    const source = from[at]!;
    let cell = movedContent(
      seed[at],
      to.row - source.row,
      to.column - source.column,
    );
    if (series) cell = { ...cell, v: series[i]! };
    const old = sheet.cells.get(cellKey(to.row, to.column));
    return [
      setCell(sheet, to.row, to.column, {
        ...withContent(old, cell ?? {}),
        s: cell?.s,
      }),
    ];
  });
}

/** Extends `source` to `target` (which contains it) down, up, right or left. */
export function fillRange(
  sheet: SheetState,
  source: CellRect,
  target: CellRect,
): SheetOperation[] {
  const vertical = target.top < source.top || target.bottom > source.bottom;
  const reverse = vertical
    ? target.top < source.top
    : target.left < source.left;
  const [low, high] = vertical
    ? [source.left, source.right]
    : [source.top, source.bottom];
  const [from, to] = vertical
    ? reverse
      ? [target.top, source.top - 1]
      : [source.bottom + 1, target.bottom]
    : reverse
      ? [target.left, source.left - 1]
      : [source.right + 1, target.right];
  const [first, last] = vertical
    ? [source.top, source.bottom]
    : [source.left, source.right];
  const out: SheetOperation[] = [];
  for (let across = low; across <= high; across++) {
    const point = (along: number): CellPoint =>
      vertical
        ? { row: along, column: across }
        : { row: across, column: along };
    const points: CellPoint[] = [];
    for (let i = first; i <= last; i++) points.push(point(i));
    const targets: CellPoint[] = [];
    for (let i = from; i <= to; i++) targets.push(point(i));
    if (reverse) targets.reverse();
    const seed = points.map((p) => sheet.cells.get(cellKey(p.row, p.column)));
    out.push(...fillLine(sheet, { seed, from: points }, targets, reverse));
  }
  return out;
}

/** Writes a block of cells at a corner, growing the sheet when it must. */
export function writeBlock(
  sheet: SheetState,
  at: CellPoint,
  block: readonly (readonly (WarSheetCell | undefined)[])[],
): SheetOperation[] {
  const width = block.reduce((n, row) => Math.max(n, row.length), 0);
  const rows = Math.max(sheet.meta.rows, at.row + block.length);
  const columns = Math.max(sheet.meta.columns, at.column + width);
  const out: SheetOperation[] =
    rows !== sheet.meta.rows || columns !== sheet.meta.columns
      ? [{ type: 'meta', sheet, meta: { rows, columns } }]
      : [];
  block.forEach((line, r) =>
    line.forEach((cell, c) => {
      if (!isLocked(sheet, at.row + r, at.column + c))
        out.push(setCell(sheet, at.row + r, at.column + c, cell));
    }),
  );
  return out;
}

/** The block grown until it cuts no merged cell. */
export function expandToMerges(sheet: SheetState, rect: CellRect): CellRect {
  let out = rect;
  let grown = true;
  while (grown) {
    grown = false;
    for (const text of sheet.meta.merges) {
      const m = parseRect(text)!;
      if (!rectsTouch(out, m)) continue;
      const next = {
        top: Math.min(out.top, m.top),
        left: Math.min(out.left, m.left),
        bottom: Math.max(out.bottom, m.bottom),
        right: Math.max(out.right, m.right),
      };
      grown ||= formatRect(next) !== formatRect(out);
      out = next;
    }
  }
  return out;
}

/** Merges a block, or unmerges it when it touches merged cells. */
export function toggleMerge(
  sheet: SheetState,
  rect: CellRect,
): SheetOperation[] {
  const rest = sheet.meta.merges.filter(
    (m) => !rectsTouch(parseRect(m)!, rect),
  );
  if (rest.length !== sheet.meta.merges.length)
    return [{ type: 'meta', sheet, meta: { merges: rest } }];
  if (rect.top === rect.bottom && rect.left === rect.right) return [];
  const covered: SheetOperation[] = [];
  eachCell(sheet, rect, (row, column) => {
    const cell = sheet.cells.get(cellKey(row, column));
    if (cell && (row !== rect.top || column !== rect.left))
      covered.push(setCell(sheet, row, column, withContent(cell, {})));
  });
  return [
    ...covered,
    { type: 'meta', sheet, meta: { merges: [...rest, formatRect(rect)] } },
  ];
}
