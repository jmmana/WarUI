import type { WarPivotGridExportRow, WarPivotGridExportTable, WarPivotGridXlsxOptions } from './pivot-export-types.js';
import { isNumber } from './pivot-export-csv.js';
import { ISO_DATE, formatReferenceList, computeDateSerial, getCellReference } from './pivot-export-cells.js';
import type { Styles } from './pivot-export-xlsx-styles.js';

/** One cell of the sheet before it is written as XML. */
export type SheetCell = {
  v: string | number | null;
  s?: number;
  f?: string;
  date?: boolean;
};

/** What the body cells of a sheet need. */
export interface BodyContext {
  t: WarPivotGridExportTable;
  o: WarPivotGridXlsxOptions;
  st: Styles;
  rows: readonly WarPivotGridExportRow[];
  hdrRows: number;
  /** Formulas written so far. */
  formulaCount: number;
}

const AGGREGATE_FUNCTIONS: Record<string, string> = {
  sum: 'SUM',
  count: 'SUM',
  min: 'MIN',
  max: 'MAX',
  average: 'AVERAGE',
  avg: 'AVERAGE',
};

/** Header rows as cells, and the merge ranges of spanning headers. */
export function createHeaderGrid(
  t: WarPivotGridExportTable,
  o: WarPivotGridXlsxOptions,
  hdr: number,
): { grid: SheetCell[][]; merges: string[] } {
  const grid: SheetCell[][] = [];
  const merges: string[] = [];
  t.headers.forEach((h, r) => {
    grid[r] = h.map((v) => ({ v, s: hdr }));
  });
  if (o.mergeHeaders ?? true)
    for (const s of t.spans)
      if (s.rs > 1 || s.cs > 1) {
        merges.push(`${getCellReference(s.r, s.c)}:${getCellReference(s.r + s.rs - 1, s.c + s.cs - 1)}`);
        for (let r = s.r; r < s.r + s.rs; r++)
          for (let c = s.c; c < s.c + s.cs; c++)
            if (r !== s.r || c !== s.c)
              (grid[r] as SheetCell[])[c] = { v: null, s: hdr };
      }
  return { grid, merges };
}

/** Label cells of a row: dates as serials, other labels indented. */
function getLabelCells(ctx: BodyContext, r: WarPivotGridExportRow): SheetCell[] {
  const { t, o, st } = ctx;
  const bold = r.kind !== 'value' && (o.styles ?? true);
  return r.labels.map((l, c): SheetCell => {
    const iso = ISO_DATE.exec(l);
    if (iso)
      return {
        v: computeDateSerial(new Date(Date.UTC(+iso[1]!, +iso[2]! - 1, +iso[3]!))),
        s: st.id({ numFmt: 'yyyy-mm-dd', bold }),
        date: true,
      };
    const indent = o.indentLabels && c === t.labelCols - 1 ? r.depth : 0;
    return { v: l, s: st.id({ bold, indent }) };
  });
}

/** Sets the formula of a summary cell: the sum of its detail cells, or a hook. */
function applyFormula(
  ctx: BodyContext,
  cell: SheetCell,
  r: WarPivotGridExportRow,
  i: number,
  c: number,
  agg: string,
) {
  const { t, o, rows, hdrRows } = ctx;
  const fn = AGGREGATE_FUNCTIONS[agg];
  const col = t.labelCols + c;
  const refs: string[] = [];
  rows.forEach((d, j) => {
    if (d.kind === 'value' && r.path.every((x, k) => d.path[k] === x))
      refs.push(getCellReference(hdrRows + j, col));
  });
  let f: string | undefined =
    fn && refs.length ? `${fn}(${formatReferenceList(refs)})` : undefined;
  if (!f && (o.formulaFallback ?? 'value') === 'omit') cell.v = null;
  const hook = o.exportFormula?.({
    row: hdrRows + i,
    column: col,
    kind: r.kind,
    aggregate: agg,
    formula: f,
  });
  if (hook === null) f = undefined;
  else if (typeof hook === 'string') f = hook;
  if (f) {
    cell.f = f;
    ctx.formulaCount++;
    if (o.cacheFormulaResults === false) cell.v = null;
  }
}

/** Value cells of a row, with formats, fills and optional formulas. */
function getValueCells(
  ctx: BodyContext,
  r: WarPivotGridExportRow,
  i: number,
): SheetCell[] {
  const { t, o, st } = ctx;
  const bold = r.kind !== 'value' && (o.styles ?? true);
  return r.values.map((v, c) => {
    const vi = r.valueIdx[c] ?? 0;
    const fmt =
      o.formatMapping?.[t.fieldIds[vi] ?? ''] ?? t.formats[vi] ?? 'General';
    const fill = r.fills?.[c];
    const cell: SheetCell = {
      v,
      s: st.id({ numFmt: fmt, bold, ...(fill ? { fill } : {}) }),
    };
    if ((o.formulas ?? false) && r.kind !== 'value' && isNumber(v))
      applyFormula(ctx, cell, r, i, c, t.aggregates[vi] ?? 'sum');
    return cell;
  });
}

/** Writes the body rows of the sheet into `grid`. */
export function updateBodyGrid(ctx: BodyContext, grid: SheetCell[][]) {
  ctx.rows.forEach((r, i) => {
    grid[ctx.hdrRows + i] = [...getLabelCells(ctx, r), ...getValueCells(ctx, r, i)];
  });
}
