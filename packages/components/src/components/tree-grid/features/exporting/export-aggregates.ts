import { treeRead } from '../../tree-model.js';
import type { Col, TreeExportOptions, TreeExportRow } from '../../tree-io.js';
import type { WarTreeGrid } from '../../war-tree-grid.js';
import type { ExportAggEntry, ExportTotal } from './export-types.js';

/** Reduces numbers with a named aggregate (count, sum, avg, min, max). */
export const agg = (name: string, nums: number[]): number | undefined => {
  if (name === 'count') return nums.length;
  if (!nums.length) return undefined;
  if (name === 'sum') return nums.reduce((a, b) => a + b, 0);
  if (name === 'avg') return nums.reduce((a, b) => a + b, 0) / nums.length;
  if (name === 'min') return Math.min(...nums);
  if (name === 'max') return Math.max(...nums);
  return undefined;
};

/** Excel SUBTOTAL function numbers of the named aggregates. */
export const SUBTOTAL: Record<string, number> = {
  avg: 1,
  count: 2,
  max: 4,
  min: 5,
  sum: 9,
};

/** Everything the aggregate calculations need about the exported rows. */
export interface AggContext {
  grid: WarTreeGrid;
  rows: TreeExportRow[];
  aggCols: { c: Col; i: number }[];
  index: Map<string, number>;
  lastDesc: (i: number) => number;
  formulas: boolean;
  leadCount: number;
  rowOff: number;
}

/** Builds the aggregate context and drops formulas outside Excel exports. */
export function createAggContext(
  grid: WarTreeGrid,
  rows: TreeExportRow[],
  cols: Col[],
  o: TreeExportOptions,
  format: string,
  leadCount: number,
  warn: (m: string) => void,
): AggContext {
  const aggMode = o.exportAggregates ?? 'none';
  const aggCols = cols
    .map((c, i) => ({ c, i }))
    .filter(({ c }) => c.def.aggregate && aggMode !== 'none');
  const index = new Map(rows.map((r, i) => [r.id, i] as const));
  const lastDesc = (i: number): number => {
    const node = rows[i]!.node;
    let last = i;
    grid.walkSubtree(node.id, (n) => {
      const k = index.get(n.id);
      if (k !== undefined && k > last) last = k;
    });
    return last;
  };
  let formulas = aggMode === 'formulas';
  if (formulas && format !== 'xlsx') {
    formulas = false;
    warn('formulas are only supported in Excel exports; values used instead');
  }
  const rowOff = o.includeHeader === false ? 1 : 2;
  return { grid, rows, aggCols, index, lastDesc, formulas, leadCount, rowOff };
}

/** Names the aggregate of a column when it is a built-in string. */
export const aggName = (c: Col): string | undefined =>
  typeof c.def.aggregate === 'string' ? c.def.aggregate : undefined;

/** Computes the aggregate of a column over the given leaf row ids. */
export function aggValue(grid: WarTreeGrid, c: Col, ids: string[]): unknown {
  const a = c.def.aggregate;
  const leafRows = ids.map((id) => grid.getNodeById(id)!.row);
  const nums = leafRows
    .map((r) =>
      c.def.valueGetter ? c.def.valueGetter(r) : treeRead(r, c.field),
    )
    .filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
  if (typeof a === 'function') return a(leafRows);
  if (typeof a === 'string') return agg(a, nums);
  if (Array.isArray(a)) return agg(String(a[0]), nums);
  return undefined;
}

/** Lists the exported leaf row ids under a group row. */
export function listLeafIds(ctx: AggContext, i: number): string[] {
  const ids: string[] = [];
  ctx.grid.walkSubtree(ctx.rows[i]!.id, (n) => {
    if (ctx.index.has(n.id) && !n.children.some((k) => ctx.index.has(k.id)))
      ids.push(n.id);
  });
  return ids;
}

/** Gives the Excel column letter of a data column after the lead columns. */
export const columnLetter = (leadCount: number, ci: number): string =>
  String.fromCharCode(65 + leadCount + ci);

/** Writes an Excel SUBTOTAL formula over a column range. */
export const subtotalFormula = (
  name: string,
  col: string,
  from: number,
  to: number,
): string => `SUBTOTAL(${SUBTOTAL[name]},${col}${from}:${col}${to})`;

/** Computes the aggregate of every group row and column. */
export function computeParentAgg(
  ctx: AggContext,
  warn: (m: string) => void,
): Map<string, ExportAggEntry> {
  const parentAgg = new Map<string, ExportAggEntry>();
  if (!ctx.aggCols.length) return parentAgg;
  const { grid, formulas, rowOff } = ctx;
  ctx.rows.forEach((r, i) => {
    const hasKids = ctx.lastDesc(i) > i;
    if (!hasKids) return;
    for (const { c, i: ci } of ctx.aggCols) {
      const fromGrid = grid.getAggregateValue(r.id, c.field);
      const value = fromGrid ?? aggValue(grid, c, listLeafIds(ctx, i));
      const name = aggName(c);
      const entry: ExportAggEntry = { value };
      if (formulas && name && SUBTOTAL[name]) {
        const col = columnLetter(ctx.leadCount, ci);
        entry.formula = subtotalFormula(
          name,
          col,
          i + rowOff + 1,
          ctx.lastDesc(i) + rowOff,
        );
      } else if (formulas && !name)
        warn(`aggregate of "${c.field}" has no formula form; value used`);
      parentAgg.set(`${i}:${ci}`, entry);
    }
  });
  return parentAgg;
}

/** Counts the summary rows of the 'below' position and warns when impossible. */
export function countSummaryRows(
  ctx: AggContext,
  o: TreeExportOptions,
  format: string,
  warn: (m: string) => void,
): number {
  const nestedJson = format === 'json' && (o.jsonShape ?? 'nested') !== 'flat';
  const summaryRows =
    o.aggregateRowPosition === 'below' && !nestedJson
      ? ctx.rows.filter((_, i) => ctx.lastDesc(i) > i).length
      : 0;
  if (o.aggregateRowPosition === 'below' && !summaryRows && nestedJson)
    warn(
      'aggregateRowPosition "below" needs a flat format; aggregates stay in the group rows',
    );
  return summaryRows;
}

/** Builds the cell of the grand total row for one column. */
function computeTotalCell(
  ctx: AggContext,
  c: Col,
  summaryRows: number,
): ExportAggEntry | undefined {
  const ac = ctx.aggCols.find((x) => x.c === c);
  if (!ac) return undefined;
  const { rows, lastDesc, rowOff } = ctx;
  const ids = rows
    .map((_, i) => i)
    .filter((i) => lastDesc(i) === i)
    .map((i) => rows[i]!.id);
  const name = aggName(c);
  const col = columnLetter(ctx.leadCount, ac.i);
  return ctx.formulas && name && SUBTOTAL[name]
    ? {
        value: aggValue(ctx.grid, c, ids),
        formula: subtotalFormula(
          name,
          col,
          rowOff,
          rows.length + summaryRows + rowOff - 1,
        ),
      }
    : { value: aggValue(ctx.grid, c, ids) };
}

/** Builds the grand total row when it is requested and a column aggregates. */
export function computeGrandTotal(
  ctx: AggContext,
  cols: Col[],
  o: TreeExportOptions,
  summaryRows: number,
): ExportTotal | undefined {
  if (!o.exportGrandTotal || !ctx.aggCols.length) return undefined;
  return {
    caption:
      typeof o.exportGrandTotal === 'string' ? o.exportGrandTotal : 'Total',
    cells: cols.map((c) => computeTotalCell(ctx, c, summaryRows)),
  };
}
