/** Grouping, row building and arranging of the `war-bar-chart` data pipeline. */
import type {
  DataDiagnostic,
  DataSeries,
  PipelineInput,
} from './bar-chart-data.js';
import {
  computeText,
  getReason,
  computeReduce,
  computeTotal,
  formatCategory,
} from './bar-chart-data-values.js';
import { readPath } from './bar-chart-layout.js';
import type { WarBarChartRow } from './bar-chart-types.js';

export type Grouped = Map<
  string,
  { datum: unknown; cells: unknown[][]; at: number[][] }
>;

export interface RowSink {
  warnings: { category: string; series: string; value: unknown }[];
  diagnostics: DataDiagnostic[];
  dropped: Set<WarBarChartRow>;
}

/** Groups the records by category, collecting the raw cells of each series. */
export function computeRecords(
  records: unknown[],
  series: DataSeries[],
  input: PipelineInput,
): Grouped {
  const { seriesField } = input;
  const grouped: Grouped = new Map();
  records.forEach((datum, index) => {
    // Without a long format or an aggregation every datum keeps its own band.
    const id =
      seriesField || input.aggregate
        ? formatCategory(readPath(datum, input.categoryKey))
        : `${index}`;
    let group = grouped.get(id);
    if (!group) {
      group = {
        datum,
        cells: series.map(() => []),
        at: series.map(() => []),
      };
      grouped.set(id, group);
    }
    const cells = group.cells;
    series.forEach((item, s) => {
      if (!seriesField) {
        cells[s]!.push(readPath(datum, item.key));
        group.at[s]!.push(index);
      } else if (String(readPath(datum, seriesField)) === String(item.key)) {
        cells[s]!.push(readPath(datum, input.valueKey));
        group.at[s]!.push(index);
      }
    });
  });
  return grouped;
}

/** Reduces the raw cells of one series to a value, recording invalid ones. */
function computeCells(
  ctx: {
    input: PipelineInput;
    sink: RowSink;
    nameOf: (s: number) => string;
    category: string;
  },
  s: number,
  list: unknown[],
  at: number[],
): { value: number | null; drop: boolean } {
  const { input, sink, nameOf, category } = ctx;
  const numbers: number[] = [];
  let isDrop = false;
  list.forEach((raw, k) => {
    const { value, reason } = getReason(raw, input.coerce);
    if (value !== null) numbers.push(value);
    else if (reason) {
      const mode = input.invalidValueMode ?? 'gap';
      const rowIndex = at[k]!;
      const field = nameOf(s);
      sink.warnings.push({ category, series: field, value: raw });
      if (mode === 'throw')
        throw new TypeError(
          `Invalid bar value at row ${rowIndex}, field "${field}": ${JSON.stringify(String(raw))}`,
        );
      sink.diagnostics.push({ rowIndex, field, raw, reason, action: mode });
      if (mode === 'zero') numbers.push(0);
      if (mode === 'drop') isDrop = true;
    }
  });
  if (numbers.length)
    return { value: computeReduce(numbers, input.aggregate), drop: isDrop };
  return { value: input.nullPolicy === 'zero' ? 0 : null, drop: isDrop };
}

/** Builds one row per group, dropping rows that asked for it. */
export function createRows(
  grouped: Grouped,
  input: PipelineInput,
  sink: RowSink,
  nameOf: (s: number) => string,
): WarBarChartRow[] {
  const rows: WarBarChartRow[] = [...grouped.values()].map(
    ({ datum, cells, at }) => {
      const category = formatCategory(readPath(datum, input.categoryKey));
      const ctx = { input, sink, nameOf, category };
      let isDrop = false;
      const values = cells.map((list, s) => {
        const cell = computeCells(ctx, s, list, at[s]!);
        if (cell.drop) isDrop = true;
        return cell.value;
      });
      const row = { category, datum, values };
      if (isDrop) sink.dropped.add(row);
      return row;
    },
  );
  return sink.dropped.size
    ? rows.filter((row) => !sink.dropped.has(row))
    : rows;
}

/** Applies the explicit categories and the category order. */
export function computeRows(
  rows: WarBarChartRow[],
  series: DataSeries[],
  input: PipelineInput,
): WarBarChartRow[] {
  let out = rows;
  if (input.categories?.length) {
    const byName = new Map(out.map((row) => [row.category, row]));
    out = input.categories.map(
      (category) =>
        byName.get(category) ?? {
          category,
          datum: {},
          values: series.map(() => null),
        },
    );
  }
  const order = input.categoryOrder;
  if (typeof order === 'function')
    out.sort((a, b) => order(a.category, b.category));
  else if (order === 'asc' || order === 'desc')
    out.sort(
      (a, b) =>
        computeText(a.category, b.category) * (order === 'asc' ? 1 : -1),
    );
  else if (order === 'reverse') out.reverse();
  return out;
}

/** Sorts the rows by category or by the value of a series. */
export function computeSortedRows(
  rows: WarBarChartRow[],
  series: DataSeries[],
  input: PipelineInput,
  nameOf: (s: number) => string,
): void {
  const { sort } = input;
  if (!sort) return;
  const at = series.findIndex((_, s) => nameOf(s) === sort.by);
  const measure = (row: WarBarChartRow) =>
    at < 0 ? computeTotal(row) : (row.values[at] ?? 0);
  rows.sort((a, b) => {
    const result =
      sort.by === 'category'
        ? computeText(a.category, b.category)
        : measure(a) - measure(b);
    return sort.direction === 'desc' ? -result : result;
  });
}

/** Keeps the top rows and folds the rest into one other row. */
export function computeTopRows(
  rows: WarBarChartRow[],
  series: DataSeries[],
  input: PipelineInput,
): WarBarChartRow[] {
  const { topN } = input;
  if (!(topN && topN.count > 0 && rows.length > topN.count)) return rows;
  const keep = new Set(
    [...rows]
      .sort((a, b) => computeTotal(b) - computeTotal(a))
      .slice(0, topN.count),
  );
  const rest = rows.filter((row) => !keep.has(row));
  const out = rows.filter((row) => keep.has(row));
  out.push({
    category: topN.otherLabel ?? 'Other',
    datum: { members: rest.map((row) => row.datum) },
    values: series.map((_, s) => {
      const numbers = rest.flatMap((row) => row.values[s] ?? []);
      return numbers.length
        ? computeReduce(numbers, topN.otherAggregate)
        : null;
    }),
  });
  return out;
}

/** Scales the values to a share of the grand total or of the row total. */
export function computeNormalizedRows(
  rows: WarBarChartRow[],
  input: PipelineInput,
): WarBarChartRow[] {
  if (!input.normalize || input.normalize === 'none') return rows;
  const grand = rows.reduce((sum, row) => sum + computeTotal(row), 0);
  return rows.map((row) => {
    const total =
      input.normalize === 'percentOfTotal' ? grand : computeTotal(row);
    return {
      ...row,
      values: row.values.map((v) => (v === null || !total ? null : v / total)),
    };
  });
}
