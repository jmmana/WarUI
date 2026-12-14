/** Turns the supported inputs of the heatmap into a labelled grid. */
import { field, toNumber } from '../chart-kit/chart-element.js';

export interface WarHeatmapGrid {
  rows: string[];
  columns: string[];
  /** `null` means no data; it is never drawn or counted as zero. */
  values: (number | null)[][];
  /** Second measure, when `secondaryField` is set. */
  second: (number | null)[][];
  warnings: string[];
}

export type WarHeatmapCombine =
  'sum' | 'mean' | 'count' | 'min' | 'max' | 'median';
export type WarHeatmapCombineFn = (values: number[]) => number;
export type WarHeatmapTimeBucket = 'weekday-hour' | 'day' | 'month';

export function combineValues(
  values: number[],
  how: WarHeatmapCombine | WarHeatmapCombineFn,
): number | null {
  if (typeof how === 'function') return how(values);
  if (how === 'count') return values.length;
  if (!values.length) return null;
  const sum = values.reduce((a, b) => a + b, 0);
  if (how === 'sum') return sum;
  if (how === 'mean') return sum / values.length;
  if (how === 'min') return Math.min(...values);
  if (how === 'max') return Math.max(...values);
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2
    ? sorted[mid]!
    : (sorted[mid - 1]! + sorted[mid]!) / 2;
}

export function matrixGrid(
  data: unknown[][],
  rows: string[] | undefined,
  columns: string[] | undefined,
): WarHeatmapGrid {
  const width = Math.max(0, ...data.map((r) => r.length));
  const warnings: string[] = [];
  const values = data.map((row, y) => {
    if (row.length !== width)
      warnings.push(`row ${y + 1}: ${row.length} of ${width} values`);
    return Array.from({ length: width }, (_, x) => {
      const raw = row[x];
      const value = toNumber(raw);
      if (value === null && raw !== null && raw !== undefined)
        warnings.push(
          `row ${y + 1}, column ${x + 1}: "${JSON.stringify(raw)}" is not a number`,
        );
      return value;
    });
  });
  return {
    rows: values.map((_, i) => rows?.[i] ?? String(i + 1)),
    columns: Array.from(
      { length: width },
      (_, i) => columns?.[i] ?? String(i + 1),
    ),
    values,
    second: [],
    warnings,
  };
}

export interface WarHeatmapPivot {
  x: string;
  y: string;
  value: string;
  second: string;
  combine: WarHeatmapCombine | WarHeatmapCombineFn;
  rows?: string[] | undefined;
  columns?: string[] | undefined;
}

/** Pivots flat records; labels keep the order of first appearance. */
export function pivotGrid(
  records: unknown[],
  p: WarHeatmapPivot,
): WarHeatmapGrid {
  const rows = [...(p.rows ?? [])];
  const columns = [...(p.columns ?? [])];
  const cells = new Map<string, [number[], number[]]>();
  const warnings: string[] = [];
  let missing = 0;
  for (const record of records) {
    const x = field(record, p.x) as string | undefined;
    const y = field(record, p.y) as string | undefined;
    if (x === undefined || y === undefined) {
      missing++;
      continue;
    }
    const column = String(x);
    const row = String(y);
    if (!columns.includes(column)) columns.push(column);
    if (!rows.includes(row)) rows.push(row);
    const key = `${row}\n${column}`;
    const cell = cells.get(key) ?? [[], []];
    const value = toNumber(field(record, p.value));
    if (value !== null) cell[0].push(value);
    const second = p.second ? toNumber(field(record, p.second)) : null;
    if (second !== null) cell[1].push(second);
    cells.set(key, cell);
  }
  if (missing)
    warnings.push(`${missing} records have no "${p.x}" or "${p.y}" field`);
  const read = (i: 0 | 1) =>
    rows.map((row) =>
      columns.map((column) => {
        const cell = cells.get(`${row}\n${column}`);
        return cell?.[i].length ? combineValues(cell[i], p.combine) : null;
      }),
    );
  return {
    rows,
    columns,
    values: read(0),
    second: p.second ? read(1) : [],
    warnings,
  };
}

/** Two-dimensional histogram of `{x, y}` points. */
export function binGrid(
  points: unknown[],
  xField: string,
  yField: string,
  binsX: number | number[],
  binsY: number | number[],
): WarHeatmapGrid {
  const read = points
    .map((p) => [toNumber(field(p, xField)), toNumber(field(p, yField))])
    .filter((p): p is [number, number] => p[0] !== null && p[1] !== null);
  const edges = (values: number[], bins: number | number[]) => {
    if (Array.isArray(bins)) return bins;
    const low = Math.min(...values);
    const step = (Math.max(...values) - low) / bins || 1;
    return Array.from({ length: bins + 1 }, (_, i) => low + i * step);
  };
  const ex = edges(
    read.map((p) => p[0]),
    binsX,
  );
  const ey = edges(
    read.map((p) => p[1]),
    binsY,
  );
  // A point on an edge belongs to the upper bin, except on the last edge.
  const find = (e: number[], v: number) =>
    v === e.at(-1)
      ? e.length - 2
      : e.findIndex((from, i) => v >= from && v < e[i + 1]!);
  const values = ey.slice(1).map(() => ex.slice(1).map(() => 0));
  for (const [x, y] of read) {
    const i = find(ex, x);
    const j = find(ey, y);
    if (i >= 0 && j >= 0) values[j]![i]!++;
  }
  const label = (e: number[]) =>
    e.slice(1).map((to, i) => `${Math.round(e[i]!)}–${Math.round(to)}`);
  return {
    rows: label(ey),
    columns: label(ex),
    values,
    second: [],
    warnings: [],
  };
}

interface Parts {
  year: number;
  month: number;
  day: number;
  hour: number;
  weekday: number;
}

function zoned(date: Date, timeZone: string): Parts {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(date);
  const get = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value);
  const [year, month, day] = [get('year'), get('month'), get('day')];
  return {
    year,
    month,
    day,
    hour: get('hour'),
    weekday: new Date(Date.UTC(year, month - 1, day)).getUTCDay(),
  };
}

export interface WarHeatmapTime {
  field: string;
  value: string;
  bucket: WarHeatmapTimeBucket;
  zone: string;
  /** 0 is Sunday. */
  weekStart: number;
  locale: string;
  hour12?: boolean | undefined;
  /** Calendar system for month and week labels: `islamic`, `persian`, `buddhist`, `japanese`... Data stays absolute. */
  calendar?: string | undefined;
  combine: WarHeatmapCombine | WarHeatmapCombineFn;
}

interface Bucketed {
  x: string | number;
  y: string;
  value: unknown;
  order: number;
}

/** Groups timestamped records into time buckets. */
export function timeGrid(
  records: unknown[],
  t: WarHeatmapTime,
): WarHeatmapGrid {
  const cal = t.calendar && t.calendar !== 'gregory' ? t.calendar : '';
  const tag = cal ? `${t.locale}-u-ca-${cal}` : t.locale;
  const name = (options: Intl.DateTimeFormatOptions, date: Date) =>
    new Intl.DateTimeFormat(tag, {
      timeZone: 'UTC',
      ...options,
    }).format(date);
  const days = Array.from({ length: 7 }, (_, i) =>
    name(
      { weekday: 'short' },
      new Date(Date.UTC(2023, 0, 1 + ((t.weekStart + i) % 7))),
    ),
  );
  let bad = 0;
  const mapped = records.flatMap((record): Bucketed[] => {
    const raw = field(record, t.field) as string | number | Date;
    const date = new Date(raw);
    if (Number.isNaN(date.getTime())) {
      bad++;
      return [];
    }
    const p = zoned(date, t.zone);
    const day = new Date(Date.UTC(p.year, p.month - 1, p.day));
    const weekday = days[(p.weekday - t.weekStart + 7) % 7]!;
    const value = t.value ? field(record, t.value) : 1;
    if (t.bucket === 'weekday-hour')
      return [{ x: p.hour, y: weekday, value, order: p.hour }];
    if (t.bucket === 'month') {
      if (cal) {
        const parts = new Intl.DateTimeFormat(tag, {
          timeZone: 'UTC',
          year: 'numeric',
          month: 'numeric',
          era: 'short',
        }).formatToParts(day);
        const part = (type: string) =>
          parts.find((q) => q.type === type)?.value ?? '';
        const year = Number(part('relatedYear') || part('year'));
        const month = Number(part('month'));
        return [
          {
            x: name({ month: 'long' }, day),
            y: `${part('year')} ${part('era')}`.trim(),
            value,
            order: year * 100 + (Number.isFinite(month) ? month : 0),
          },
        ];
      }
      return [
        {
          x: name({ month: 'short' }, day),
          y: String(p.year),
          value,
          order: p.month,
        },
      ];
    }
    // Calendar: one column per week, one row per weekday.
    const start = new Date(
      day.getTime() - ((p.weekday - t.weekStart + 7) % 7) * 864e5,
    );
    return [
      {
        x: name({ month: 'short', day: 'numeric' }, start),
        y: weekday,
        value,
        order: start.getTime(),
      },
    ];
  });
  mapped.sort((a, b) => a.order - b.order);
  const hours =
    t.bucket === 'weekday-hour'
      ? Array.from({ length: 24 }, (_, i) => i)
      : undefined;
  const grid = pivotGrid(mapped, {
    x: 'x',
    y: 'y',
    value: 'value',
    second: '',
    combine: t.combine,
    rows: t.bucket === 'month' ? undefined : days,
    columns: hours?.map(String),
  });
  if (hours)
    grid.columns = hours.map((h) =>
      name(
        { hour: 'numeric', hour12: t.hour12 },
        new Date(Date.UTC(2023, 0, 1, h)),
      ),
    );
  if (bad) grid.warnings.push(`${bad} records have an invalid date`);
  return grid;
}

/** Pearson correlation between every pair of numeric fields. */
export function correlationGrid(records: unknown[]): WarHeatmapGrid {
  const names = Object.entries((records[0] ?? {}) as Record<string, unknown>)
    .filter(([, v]) => typeof v === 'number')
    .map(([k]) => k);
  const series = names.map((n) =>
    records.map((r) => toNumber(field(r, n)) ?? 0),
  );
  return {
    rows: names,
    columns: names,
    values: series.map((a) => series.map((b) => pearson(a, b))),
    second: [],
    warnings: [],
  };
}

function pearson(a: number[], b: number[]): number | null {
  const mean = (v: number[]) => v.reduce((s, n) => s + n, 0) / v.length;
  const ma = mean(a);
  const mb = mean(b);
  let top = 0;
  let da = 0;
  let db = 0;
  a.forEach((v, i) => {
    top += (v - ma) * (b[i]! - mb);
    da += (v - ma) ** 2;
    db += (b[i]! - mb) ** 2;
  });
  return da && db ? top / Math.sqrt(da * db) : null;
}

/** Smooths points onto a grid with a Gaussian kernel; coordinates are 0 to 100. */
export function densityGrid(
  points: unknown[],
  xField: string,
  yField: string,
  weightField: string,
  radius: number,
  cells = 30,
): WarHeatmapGrid {
  const values = Array.from({ length: cells }, (_, row) =>
    Array.from({ length: cells }, (_, column) => {
      const x = ((column + 0.5) / cells) * 100;
      const y = ((row + 0.5) / cells) * 100;
      const total = points.reduce<number>((sum, p) => {
        const dx = (toNumber(field(p, xField)) ?? 0) - x;
        const dy = (toNumber(field(p, yField)) ?? 0) - y;
        const weight = weightField ? (toNumber(field(p, weightField)) ?? 0) : 1;
        return (
          sum + weight * Math.exp(-(dx * dx + dy * dy) / (2 * radius * radius))
        );
      }, 0);
      return total < 0.05 ? null : Math.round(total * 100) / 100;
    }),
  );
  const labels = Array.from({ length: cells }, (_, i) =>
    String(Math.round((i / cells) * 100)),
  );
  return {
    rows: labels,
    columns: labels,
    values,
    second: [],
    warnings: [],
  };
}

export type WarHeatmapLinkage = 'average' | 'single' | 'complete';

export interface WarHeatmapMerge {
  a: number;
  b: number;
  distance: number;
}

/** Agglomerative clustering; returns the leaf order and the merges. */
export function cluster(
  vectors: (number | null)[][],
  linkage: WarHeatmapLinkage,
  distance: 'euclidean' | 'correlation',
): { order: number[]; merges: WarHeatmapMerge[] } {
  const clean = vectors.map((v) => v.map((n) => n ?? 0));
  const between = (i: number, j: number) =>
    distance === 'correlation'
      ? 1 - (pearson(clean[i]!, clean[j]!) ?? 0)
      : Math.hypot(...clean[i]!.map((v, k) => v - clean[j]![k]!));
  const groups = clean.map((_, i) => ({ id: i, leaves: [i] }));
  const merges: WarHeatmapMerge[] = [];
  while (groups.length > 1) {
    let best = { i: 0, j: 1, d: Infinity };
    for (let i = 0; i < groups.length; i++)
      for (let j = i + 1; j < groups.length; j++) {
        const all = groups[i]!.leaves.flatMap((a) =>
          groups[j]!.leaves.map((b) => between(a, b)),
        );
        const d =
          linkage === 'single'
            ? Math.min(...all)
            : linkage === 'complete'
              ? Math.max(...all)
              : all.reduce((s, n) => s + n, 0) / all.length;
        if (d < best.d) best = { i, j, d };
      }
    const a = groups[best.i]!;
    const b = groups[best.j]!;
    merges.push({ a: a.id, b: b.id, distance: best.d });
    groups.splice(best.j, 1);
    groups[best.i] = {
      id: clean.length + merges.length - 1,
      leaves: [...a.leaves, ...b.leaves],
    };
  }
  return { order: groups[0]?.leaves ?? [], merges };
}

/** Block means of `factor` x `factor` cells, with the first label of each block: a coarse first picture. */
export function coarsen(grid: WarHeatmapGrid, factor: number): WarHeatmapGrid {
  const f = Math.max(1, Math.floor(factor));
  if (f === 1) return grid;
  const rows: string[] = [];
  const columns: string[] = [];
  for (let r = 0; r < grid.rows.length; r += f) rows.push(grid.rows[r]!);
  for (let c = 0; c < grid.columns.length; c += f)
    columns.push(grid.columns[c]!);
  const block = (source: (number | null)[][], r0: number, c0: number) => {
    let sum = 0;
    let n = 0;
    for (let r = r0; r < Math.min(source.length, r0 + f); r++)
      for (let c = c0; c < Math.min(source[r]?.length ?? 0, c0 + f); c++) {
        const v = source[r]![c];
        if (v !== null && v !== undefined) {
          sum += v;
          n++;
        }
      }
    return n ? sum / n : null;
  };
  const values = rows.map((_, ri) =>
    columns.map((_, ci) => block(grid.values, ri * f, ci * f)),
  );
  return { ...grid, rows, columns, values, second: [] };
}
