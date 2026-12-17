import type * as Cluster from './features/cluster.js';
import { field } from '../chart-kit/chart-element.js';
import type { WarChartMark } from '../chart-kit/chart-types.js';
import { binGrid, coarsen, combineValues, correlationGrid, densityGrid, matrixGrid, pivotGrid, timeGrid, type WarHeatmapGrid } from './heatmap-data.js';
import type { WarHeatmapLine } from './heatmap-types.js';
import type { HeatmapHost } from './heatmap-host.js';
import type { WarHeatmap } from './war-heatmap.js';

/** Executes read for WarHeatmap. */
export function read(host: HeatmapHost, records: unknown[]): WarHeatmapGrid {
  if (!records.length) return { rows: [], columns: [], values: [], second: [], warnings: [] };
  const v = host.variant;
  if (v === 'calendar' || v === 'weekhour' || v === 'month')
    return timeGrid(records, {
      field: host.timeField,
      value: records.some((r) => field(r, host.valueField) !== undefined)
        ? host.valueField
        : '',
      bucket:
        v === 'calendar' ? 'day' : v === 'month' ? 'month' : 'weekday-hour',
      zone: host.timeZone,
      weekStart: host.weekStart,
      locale: host.resolvedLocale,
      hour12: host.hour12,
      calendar: host.calendarSystem,
      combine: host.combine,
    });
  if (v === 'correlation') return correlationGrid(records);
  if (v === 'density')
    return densityGrid(
      records,
      host.xField,
      host.yField,
      host.weightField,
      host.pointRadius,
    );
  if (v === 'bins')
    return binGrid(records, host.xField, host.yField, host.binsX, host.binsY);
  if (Array.isArray(records[0])) {
    const grid = matrixGrid(records as unknown[][], host.rows, host.columns);
    if (host.categoryColors) grid.warnings = [];
    return grid;
  }
  return pivotGrid(records, {
    x: host.xField,
    y: host.yField,
    value: host.valueField,
    second: host.secondaryField,
    combine: host.combine,
    rows: host.rows,
    columns: host.columns,
  });
}

/** Collapses grouped columns in a heatmap grid according to columnGroups. */
function applyColumnGroups(host: HeatmapHost, g: WarHeatmapGrid): WarHeatmapGrid {
  for (const group of host.columnGroups ?? []) {
    if (!host.collapsedGroups.includes(group.label)) continue;
    const at = group.members
      .map((m) => g.columns.indexOf(m))
      .filter((i) => i >= 0);
    if (!at.length) continue;
    const fold = (row: (number | null)[]) => {
      const sum = combineValues(
        at.flatMap((i) => row[i] ?? []),
        host.combine,
      );
      return row.flatMap((v, i) =>
        i === at[0] ? [sum] : at.includes(i) ? [] : [v],
      );
    };
    g = {
      ...g,
      columns: g.columns.flatMap((c, i) =>
        i === at[0] ? [group.label] : at.includes(i) ? [] : [c],
      ),
      values: g.values.map(fold),
      second: g.second.map(fold),
    };
  }
  return g;
}

/** Applies row/column sorting, custom row order, and hierarchical clustering to a grid. */
function sortAndClusterGrid(host: HeatmapHost, g: WarHeatmapGrid, rows: (indexes: number[]) => WarHeatmapGrid, columns: (indexes: number[]) => WarHeatmapGrid): WarHeatmapGrid {
  const total = (line: (number | null)[]) =>
    line.reduce<number>((s, v) => s + (v ?? 0), 0);
  const collator = new Intl.Collator(host.resolvedLocale, { numeric: true });
  const sorted = (
    names: string[],
    how: WarHeatmapLine,
    line: (i: number) => (number | null)[],
  ) =>
    [...names.keys()].sort((a, b) =>
      how === 'label'
        ? collator.compare(names[a]!, names[b]!)
        : total(line(b)) - total(line(a)),
    );
  if (host.sortRows !== 'none')
    g = rows(sorted(g.rows, host.sortRows, (i) => g.values[i]!));
  if (host.sortColumns !== 'none')
    g = columns(
      sorted(g.columns, host.sortColumns, (i) => g.values.map((r) => r[i]!)),
    );
  if (host.rowOrder) {
    const order = host.rowOrder;
    g = rows(
      [...g.rows.keys()].sort(
        (a, b) => order.indexOf(g.rows[a]!) - order.indexOf(g.rows[b]!),
      ),
    );
  }
  host.merges = [];
  if (host.cluster && g.rows.length > 1) {
    const tree = host.feature<typeof Cluster>('cluster')?.run(
      g.values,
      host.cluster,
      host.distance,
    );
    if (tree) {
      host.merges = tree.merges;
      host.leaves = tree.order;
      g = rows(tree.order);
    }
  }
  return g;
}

/** Executes arrange for WarHeatmap. */
export function arrange(host: HeatmapHost, grid: WarHeatmapGrid): WarHeatmapGrid {
  let g = grid;
  const columns = (indexes: number[]): WarHeatmapGrid => ({
    ...g,
    columns: indexes.map((i) => g.columns[i]!),
    values: g.values.map((row) => indexes.map((i) => row[i]!)),
    second: g.second.map((row) => indexes.map((i) => row[i]!)),
  });
  const rows = (indexes: number[]): WarHeatmapGrid => ({
    ...g,
    rows: indexes.map((i) => g.rows[i]!),
    values: indexes.map((i) => g.values[i]!),
    second: g.second.length ? indexes.map((i) => g.second[i]!) : [],
  });
  if (host.windowSize && g.columns.length > host.windowSize)
    g = columns(
      [...g.columns.keys()].slice(g.columns.length - host.windowSize),
    );
  g = applyColumnGroups(host, g);
  g = sortAndClusterGrid(host, g, rows, columns);
  if (host.refinementSteps > 0 && host.refineStep < host.refinementSteps)
    g = coarsen(g, 2 ** (host.refinementSteps - host.refineStep));
  return g;
}

/** Populates WarChartMark entries and cell lookup map from the arranged grid. */
function buildHeatmapCellMarks(host: HeatmapHost, g: WarHeatmapGrid, source: unknown[]): WarChartMark[] {
  const marks: WarChartMark[] = [];
  g.rows.forEach((row, y) =>
    g.columns.forEach((column, x) => {
      const key = `${row} · ${column}`;
      const over = host.overrides.get(key);
      const value = over === undefined ? g.values[y]![x]! : over;
      g.values[y]![x] = value;
      const hidden =
        (host.triangle === 'lower' && x > y) ||
        (host.triangle === 'upper' && x < y) ||
        (host.hideDiagonal && x === y);
      if (hidden) return;
      if (value !== null) host.numbers.push(value);
      host.cells.set(key, { row: y, column: x, value });
      marks.push({
        key,
        label: key,
        value: value ?? NaN,
        color: '',
        raw: host.category(row, column, source) ?? {
          row,
          column,
          value,
        },
      });
    }),
  );
  host.numbers.sort((a, b) => a - b);
  return marks;
}

/** Executes buildMarks for WarHeatmap. */
export function buildMarks(host: HeatmapHost, records: unknown[]): WarChartMark[] {
  const start = performance.now();
  const detail = host.detail_ as { records: unknown[] } | null;
  const source = detail?.records ?? records;
  let grid = host.read(source);
  host.baseline = host.compareData ? host.read(host.compareData) : undefined;
  if (host.baseline && host.compareMode !== 'current') {
    const base = host.baseline;
    grid = {
      ...grid,
      values: grid.values.map((row, y) =>
        row.map((v, x) => {
          const was = base.values[y]?.[x] ?? null;
          if (host.compareMode === 'baseline') return was;
          return v === null || was === null ? null : v - was;
        }),
      ),
    };
  }
  host.grid = host.arrange(grid);
  const g = host.grid;
  host.cells = new Map();
  host.numbers = [];
  const marks = buildHeatmapCellMarks(host, g, source);
  for (const mark of marks) mark.color = host.colorOf(mark);
  if (host.categoryColors && marks.every((m) => Number.isNaN(m.value)))
    for (const mark of marks) mark.value = 0;
  const report = g.warnings.join('\n');
  if (report && report !== host.reported)
    host.emit('data-warning', { warnings: host.getWarnings() });
  host.reported = report;
  host.cost = performance.now() - start;
  return marks;
}

/** Executes category for WarHeatmap. */
export function category(host: HeatmapHost, row: string, column: string, source: unknown[],): { row: string; column: string; category: string } | undefined {
  if (!host.categoryColors) return undefined;
  const y = (host.rows ?? []).indexOf(row);
  const x = (host.columns ?? []).indexOf(column);
  const matrix = (source[y < 0 ? Number(row) - 1 : y] ?? []) as unknown[];
  const found = Array.isArray(matrix)
    ? matrix[x < 0 ? Number(column) - 1 : x]
    : field(
        source.find(
          (r) =>
            String(field(r, host.xField) as string) === column &&
            String(field(r, host.yField) as string) === row,
        ),
        host.valueField,
      );
  return { row, column, category: String((found as string) ?? '') };
}

/** Executes getGrid for WarHeatmap. */
export function getGrid(host: HeatmapHost): { rows: string[]; columns: string[]; values: (number | null)[][]; } {
  const { rows, columns, values } = host.grid;
  return {
    rows: [...rows],
    columns: [...columns],
    values: values.map((r) => [...r]),
  };
}

/** Executes getMetrics for WarHeatmap. */
export function getMetrics(host: HeatmapHost): { cells: number; drawn: number; prepareMs: number } {
  return {
    cells: host.cells.size,
    drawn: host.visibleCells,
    prepareMs: host.cost,
  };
}
