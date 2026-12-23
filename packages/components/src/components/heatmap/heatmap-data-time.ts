import { field } from '../chart-kit/chart-element.js';
import { type WarHeatmapGrid, type WarHeatmapCombine, type WarHeatmapCombineFn, type WarHeatmapTimeBucket, pivotGrid } from './heatmap-data-grid.js';

export interface Parts {
  year: number;
  month: number;
  day: number;
  hour: number;
  weekday: number;
}

/** Executes zoned. */
export function zoned(date: Date, timeZone: string): Parts {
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

export interface Bucketed {
  x: string | number;
  y: string;
  value: unknown;
  order: number;
}

/** Groups timestamped records into time buckets. */
/** Buckets a record into a month-calendar cell. */
function bucketMonthRecord(p: Parts, day: Date, weekday: string, value: unknown, t: WarHeatmapTime, name: (options: Intl.DateTimeFormatOptions, date: Date) => string, cal: string, tag: string): Bucketed[] {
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

/** Maps one dated record into its weekday-hour, month, or calendar bucket. */
function bucketTimeRecord(record: unknown, t: WarHeatmapTime, days: string[], name: (options: Intl.DateTimeFormatOptions, date: Date) => string, invalid: { count: number }, cal: string, tag: string): Bucketed[] {
    const raw = field(record, t.field) as string | number | Date;
    const date = new Date(raw);
    if (Number.isNaN(date.getTime())) {
      invalid.count++;
      return [];
    }
    const p = zoned(date, t.zone);
    const day = new Date(Date.UTC(p.year, p.month - 1, p.day));
    const weekday = days[(p.weekday - t.weekStart + 7) % 7]!;
    const value = t.value ? field(record, t.value) : 1;
    if (t.bucket === 'weekday-hour')
      return [{ x: p.hour, y: weekday, value, order: p.hour }];
    if (t.bucket === 'month') return bucketMonthRecord(p, day, weekday, value, t, name, cal, tag);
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

}

/** Executes timeGrid. */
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
  const invalid = { count: 0 };
  const mapped = records.flatMap((record) => bucketTimeRecord(record, t, days, name, invalid, cal, tag));
  bad = invalid.count;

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
