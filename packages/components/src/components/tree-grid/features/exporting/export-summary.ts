import type { Col, TreeExportOptions, TreeExportRow } from '../../tree-io.js';
import {
  SUBTOTAL,
  aggName,
  columnLetter,
  subtotalFormula,
  type AggContext,
} from './export-aggregates.js';
import type { ExportAggEntry } from './export-types.js';

/** Inputs of the summary row placement ('below' aggregate position). */
export interface SummaryInput {
  ctx: AggContext;
  cols: Col[];
  o: TreeExportOptions;
  values: unknown[][];
  labels: Map<string, string>;
  treeIdx: number;
  parentAgg: Map<string, ExportAggEntry>;
}

/** Rows, values, aggregates and last-descendant lookup after placement. */
export interface SummaryResult {
  rows: TreeExportRow[];
  values: unknown[][];
  agg: Map<string, ExportAggEntry>;
  lastDesc: (i: number) => number;
}

interface PlacedRows {
  rowsOut: TreeExportRow[];
  valuesOut: unknown[][];
  newIndex: number[];
  origOf: Map<number, number>;
  summaryOf: Map<number, number>;
}

/** Inserts a summary row after the last descendant of every group row. */
function placeSummaryRows(inp: SummaryInput): PlacedRows {
  const { ctx, cols, o, values, labels, treeIdx } = inp;
  const { rows, lastDesc } = ctx;
  const after = new Map<number, number[]>();
  rows.forEach((_, i) => {
    const last = lastDesc(i);
    if (last > i) after.set(last, [i, ...(after.get(last) ?? [])]);
  });
  const newIndex: number[] = [];
  const origOf = new Map<number, number>();
  const rowsOut: TreeExportRow[] = [];
  const valuesOut: unknown[][] = [];
  const summaryOf = new Map<number, number>();
  rows.forEach((r, i) => {
    newIndex[i] = rowsOut.length;
    origOf.set(rowsOut.length, i);
    rowsOut.push(r);
    valuesOut.push(values[i]!);
    for (const parent of after.get(i) ?? []) {
      const p = rows[parent]!;
      const id = `${p.id}::summary`;
      labels.set(
        id,
        `${o.aggregateRowLabel ?? 'Total'} ${labels.get(p.id) ?? p.id}`,
      );
      summaryOf.set(rowsOut.length, parent);
      rowsOut.push({ ...p, id, parentId: p.parentId });
      valuesOut.push(
        cols.map((_, ci) => (ci === treeIdx ? labels.get(id)! : '')),
      );
    }
  });
  return { rowsOut, valuesOut, newIndex, origOf, summaryOf };
}

/** Rebuilds the aggregates and formulas for the new summary row positions. */
function rebuildSummaryAggregates(
  inp: SummaryInput,
  placed: PlacedRows,
): Map<string, ExportAggEntry> {
  const { ctx, parentAgg } = inp;
  const { newIndex, summaryOf } = placed;
  const aggOut = new Map<string, ExportAggEntry>();
  for (const [s2, parent] of summaryOf) {
    const first = newIndex[parent]!;
    const last = newIndex[ctx.lastDesc(parent)]!;
    for (const { c, i: ci } of ctx.aggCols) {
      const entry = parentAgg.get(`${parent}:${ci}`);
      if (!entry) continue;
      const name = aggName(c);
      const col = columnLetter(ctx.leadCount, ci);
      aggOut.set(
        `${s2}:${ci}`,
        ctx.formulas && name && SUBTOTAL[name]
          ? {
              value: entry.value,
              formula: subtotalFormula(
                name,
                col,
                first + ctx.rowOff + 1,
                last + ctx.rowOff,
              ),
            }
          : { value: entry.value },
      );
    }
  }
  return aggOut;
}

/** Moves each group's aggregates to a summary row after its last descendant. */
export function applySummaryRows(inp: SummaryInput): SummaryResult {
  const placed = placeSummaryRows(inp);
  const agg = rebuildSummaryAggregates(inp, placed);
  const summaryRowIdx = new Set(placed.summaryOf.keys());
  const { origOf, newIndex } = placed;
  return {
    rows: placed.rowsOut,
    values: placed.valuesOut,
    agg,
    lastDesc: (i: number) => {
      if (summaryRowIdx.has(i)) return i;
      const orig = origOf.get(i);
      return orig === undefined ? i : newIndex[inp.ctx.lastDesc(orig)]!;
    },
  };
}
