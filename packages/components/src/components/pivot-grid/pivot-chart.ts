/** Chart integration of the pivot grid: data mapping, adapters and live binding. */
import type {
  WarPivotGridExportTable,
  WarPivotGridRowKind,
} from './pivot-export.js';

export interface WarPivotGridChartSource {
  rowPath: readonly string[];
  columnPath: readonly string[];
  kind: WarPivotGridRowKind;
  row: number;
  column: number;
}

export interface WarPivotGridChartPoint {
  category: string;
  series: string;
  value: number | null;
  source: WarPivotGridChartSource;
}

export interface WarPivotGridChartSeries {
  name: string;
  data: (number | null)[];
  points: WarPivotGridChartPoint[];
}

export interface WarPivotGridChartData {
  categories: string[];
  series: WarPivotGridChartSeries[];
}

export interface WarPivotGridChartDataOptions {
  seriesAxis?: 'columns' | 'rows';
  categoryLevel?: number;
  seriesLevel?: number;
  valueField?: string;
  includeTotals?: boolean;
}

export type WarPivotGridChartType =
  'bar' | 'column' | 'line' | 'area' | 'pie' | 'scatter';

/** What a charting library must implement to be driven by the grid. */
export interface WarPivotGridChartAdapter {
  readonly supportedTypes: readonly string[];
  create(data: WarPivotGridChartData, type: string): void;
  update(data: WarPivotGridChartData): void;
  setType?(type: string): void;
  destroy(): void;
  onPointSelect?(handler: (point: WarPivotGridChartPoint) => void): void;
  highlight?(points: readonly WarPivotGridChartPoint[]): void;
}

const key = (p: readonly string[]) => p.join('\u0000');

/** Maps the exported table to categories and series. */
export function chartDataOf(
  t: WarPivotGridExportTable,
  fieldIds: readonly string[],
  o: WarPivotGridChartDataOptions = {},
): WarPivotGridChartData {
  const level = (path: readonly string[], l: number | undefined) =>
    l === undefined ? path.join(' / ') : (path[l] ?? '');
  const headerOf = (c: number): string[] =>
    t.headers.map((h) => h[t.labelCols + c] ?? '').filter(Boolean);
  const rowIdx: number[] = [];
  t.rows.forEach((r, i) => {
    if (r.kind === 'grandTotal' && !o.includeTotals) return;
    if (r.kind === 'subtotal' && !o.includeTotals) {
      if (
        o.categoryLevel === undefined ||
        r.path.length !== o.categoryLevel + 1
      )
        return;
    } else if (
      r.kind === 'value' &&
      o.categoryLevel !== undefined &&
      r.path.length !== o.categoryLevel + 1
    )
      return;
    rowIdx.push(i);
  });
  const width = t.rows[0]?.values.length ?? 0;
  const colIdx: number[] = [];
  for (let c = 0; c < width; c++) {
    const kind = t.colKinds?.[c] ?? 'value';
    if (kind !== 'value' && !o.includeTotals) continue;
    const vi = t.rows[0]?.valueIdx[c] ?? 0;
    if (o.valueField && fieldIds[vi] !== o.valueField) continue;
    colIdx.push(c);
  }
  const rowName = (i: number) =>
    level((t.rows[i] as { path: readonly string[] }).path, o.categoryLevel);
  const colName = (c: number) => {
    const h = headerOf(c);
    const base =
      o.seriesLevel === undefined ? h.join(' / ') : (h[o.seriesLevel] ?? '');
    return base || (fieldIds[t.rows[0]?.valueIdx[c] ?? 0] ?? 'value');
  };
  const make = (
    cat: number,
    ser: number,
    byRow: boolean,
  ): WarPivotGridChartPoint => {
    const r = byRow ? cat : ser;
    const c = byRow ? ser : cat;
    const row = t.rows[r];
    const v = row?.values[c];
    return {
      category: byRow ? rowName(r) : colName(c),
      series: byRow ? colName(c) : rowName(r),
      value: typeof v === 'number' ? v : null,
      source: {
        rowPath: row?.path ?? [],
        columnPath: headerOf(c),
        kind: row?.kind ?? 'value',
        row: r,
        column: c,
      },
    };
  };
  if ((o.seriesAxis ?? 'columns') === 'columns') {
    return {
      categories: rowIdx.map(rowName),
      series: colIdx.map((c) => {
        const points = rowIdx.map((r) => make(r, c, true));
        return { name: colName(c), data: points.map((p) => p.value), points };
      }),
    };
  }
  return {
    categories: colIdx.map(colName),
    series: rowIdx.map((r) => {
      const points = colIdx.map((c) => make(c, r, false));
      return { name: rowName(r), data: points.map((p) => p.value), points };
    }),
  };
}

/** A chart type is allowed when the data fits it; otherwise the reason. */
export function chartTypeReason(
  type: string,
  data: WarPivotGridChartData,
): string | undefined {
  if (type === 'pie' && data.series.length > 1)
    return 'A pie chart shows one series; this pivot has several.';
  if (type === 'pie' && data.categories.length > 12)
    return 'A pie chart with more than 12 slices is hard to read.';
  if (type === 'scatter' && data.series.length < 2)
    return 'A scatter chart needs two value series.';
  return undefined;
}

export function suggestChartType(data: WarPivotGridChartData): string {
  if (data.series.length === 1 && data.categories.length <= 6) return 'pie';
  if (data.categories.length > 20) return 'line';
  return 'bar';
}

export function sameSource(
  a: WarPivotGridChartSource,
  b: WarPivotGridChartSource,
): boolean {
  return (
    key(a.rowPath) === key(b.rowPath) && key(a.columnPath) === key(b.columnPath)
  );
}

/** Checks an adapter against the interface; returns the failures. */
export function runAdapterConformance(make: () => WarPivotGridChartAdapter): {
  passed: boolean;
  failures: string[];
} {
  const failures: string[] = [];
  const data: WarPivotGridChartData = {
    categories: ['a'],
    series: [
      {
        name: 's',
        data: [1],
        points: [
          {
            category: 'a',
            series: 's',
            value: 1,
            source: {
              rowPath: ['a'],
              columnPath: [],
              kind: 'value',
              row: 0,
              column: 0,
            },
          },
        ],
      },
    ],
  };
  const a = make();
  if (!Array.isArray(a.supportedTypes) || a.supportedTypes.length === 0)
    failures.push('supportedTypes must list at least one type');
  for (const m of ['create', 'update', 'destroy'] as const)
    if (typeof a[m] !== 'function') failures.push(`${m} must be a function`);
  if (!failures.length) {
    try {
      a.create(data, a.supportedTypes[0] ?? 'bar');
      a.update(data);
      a.setType?.(a.supportedTypes[0] ?? 'bar');
      a.destroy();
      a.destroy();
    } catch (e) {
      failures.push(`lifecycle threw: ${String(e)}`);
    }
  }
  return { passed: failures.length === 0, failures };
}

/** Live link between the pivot and one chart: debounced, loop-safe, disposable. */
export class ChartBinding {
  private timer: ReturnType<typeof setTimeout> | undefined;
  private live = true;
  private created = false;
  private busy = false;
  updates = 0;
  type: string;
  constructor(
    readonly adapter: WarPivotGridChartAdapter,
    private readonly read: () => WarPivotGridChartData,
    readonly debounceMs: number,
    type: string,
    private readonly onError: (e: unknown, op: string) => void,
    private readonly onData: (d: WarPivotGridChartData) => void,
  ) {
    this.type = type;
    this.guard('create', () => {
      const d = this.read();
      this.adapter.create(d, this.type);
      this.created = true;
      this.onData(d);
    });
  }
  private guard(op: string, f: () => void): void {
    try {
      f();
    } catch (e) {
      this.onError(e, op);
    }
  }
  /** Called on every pivot change; one chart update per debounce window. */
  notify(): void {
    if (!this.live) return;
    if (this.timer) return;
    this.timer = setTimeout(() => {
      this.timer = undefined;
      this.flush();
    }, this.debounceMs);
  }
  flush(): void {
    if (!this.live || this.busy) return;
    this.busy = true;
    this.guard('update', () => {
      const d = this.read();
      this.adapter.update(d);
      this.updates++;
      this.onData(d);
    });
    this.busy = false;
  }
  setType(type: string): void {
    this.type = type;
    this.guard('setType', () => {
      if (this.adapter.setType) this.adapter.setType(type);
      else {
        this.adapter.destroy();
        this.adapter.create(this.read(), type);
      }
    });
  }
  highlight(points: readonly WarPivotGridChartPoint[]): void {
    this.guard('highlight', () => this.adapter.highlight?.(points));
  }
  dispose(): void {
    if (!this.live) return;
    this.live = false;
    if (this.timer) clearTimeout(this.timer);
    this.timer = undefined;
    if (this.created) this.guard('destroy', () => this.adapter.destroy());
  }
  get active(): boolean {
    return this.live;
  }
}
