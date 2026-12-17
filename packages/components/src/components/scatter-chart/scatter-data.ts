import { field, toNumber } from '../chart-kit/chart-element.js';
import type { WarChartMark, WarChartTableData } from '../chart-kit/chart-types.js';
import { cluster, type WarScatterScale, type XY } from './scatter-math.js';
import type { ScatterChartHost } from './scatter-host.js';
import type { WarScatterChart } from './war-scatter-chart.js';

/** Computes skippedCount for WarScatterChart. */
export function skippedCount(host: ScatterChartHost): number {
  return host.skipped;
}

/** Executes coordinate for WarScatterChart. */
export function coordinate(host: ScatterChartHost, value: unknown, type: WarScatterScale): number | null {
  if (type === 'category') {
    if (value === undefined || value === null) return null;
    const name = value as string;
    if (!host.categories.includes(name)) host.categories.push(name);
    return host.categories.indexOf(name);
  }
  if (type === 'time') {
    const time = new Date(value as string).getTime();
    return value === null || Number.isNaN(time) ? null : time;
  }
  const number = toNumber(value);
  return number === null || (type === 'log' && number <= 0) ? null : number;
}

/** Collects raw scatter marks from series or records before filtering and clustering. */
function collectScatterMarks(host: ScatterChartHost, records: unknown[]): WarChartMark[] {
  host.categories = [];
  host.skipped = 0;
  const groups: { name?: string; data: unknown[] }[] = host.series?.length
    ? host.series
    : [{ data: records }];
  let marks: WarChartMark[] = [];
  const seen = new Set<string>();
  for (const group of groups)
    group.data.forEach((raw, index) => {
      const pair = Array.isArray(raw) ? raw : null;
      const read = (name: string, at: number): unknown =>
        pair ? pair[at] : field(raw, name);
      const x = host.coordinate(read(host.xField, 0), host.xType);
      const y = host.coordinate(read(host.yField, 1), host.yType);
      if (x === null || y === null) {
        host.skipped++;
        return;
      }
      const series =
        group.name ??
        (host.seriesField ? String(field(raw, host.seriesField)) : undefined);
      const own = pair ? undefined : (field(raw, host.keyField) as string);
      const label = String(own ?? `${series ?? 'Point'} ${index + 1}`);
      let key = label;
      if (seen.has(key)) key = `${label} (${series ?? ''}${index + 1})`;
      seen.add(key);
      const [mx, my] = host.moved.get(key) ?? [x, y];
      marks.push({
        key,
        label,
        series,
        x: mx,
        y: my,
        value: my,
        size: host.sizeField
          ? (toNumber(field(raw, host.sizeField)) ?? 0)
          : undefined,
        color: '',
        raw,
      });
    });
  return marks;
}

/** Executes buildMarks for WarScatterChart. */
export function buildMarks(host: ScatterChartHost, records: unknown[]): WarChartMark[] {
  let marks = collectScatterMarks(host, records);
  const within = (v: number, range?: XY) =>
    !range || (v >= range[0] && v <= range[1]);
  marks = marks.filter(
    (m) =>
      within(m.x!, host.ranges?.x) &&
      within(m.y!, host.ranges?.y) &&
      within(m.size ?? 0, host.ranges?.size),
  );
  if (host.clusters > 1) {
    const own = cluster(
      marks.map((m) => [m.x!, m.y!]),
      host.clusters,
    );
    marks.forEach((m, i) => (m.series = `Cluster ${own[i]! + 1}`));
    marks.sort((a, b) => a.series!.localeCompare(b.series!));
  }
  const names = [...new Set(marks.map((m) => m.series ?? ''))];
  if (host.sort === 'label')
    names.sort(new Intl.Collator(host.resolvedLocale).compare);
  marks.forEach((m) => {
    const raw = m.raw as Record<string, unknown>;
    m.color = host.colorFor(
      {
        key: m.series ?? m.key,
        value: m.y,
        color: (raw?.[host.colorField] as string) ?? '',
      },
      names.indexOf(m.series ?? ''),
    );
  });
  // Keyboard order follows the horizontal position within each series.
  marks.sort(
    (a, b) =>
      names.indexOf(a.series ?? '') - names.indexOf(b.series ?? '') ||
      a.x! - b.x!,
  );
  if (host.skipped && host.skipped !== host.reported)
    host.emit('data-warning', {
      warnings: [`${host.skipped} points skipped`],
    });
  host.reported = host.skipped;
  return marks;
}

/** Executes legendKey for WarScatterChart. */
export function legendKey(host: ScatterChartHost, mark: WarChartMark): string {
  return mark.series ?? mark.key;
}

/** Executes legendEntries for WarScatterChart. */
export function legendEntries(host: ScatterChartHost) {
  const seen = new Map<string, WarChartMark>();
  for (const m of host.marks)
    if (m.series && !seen.has(m.series)) seen.set(m.series, m);
  return [...seen].map(([name, m], index) => ({
    index,
    label: name,
    color: m.color,
    hidden: host.hiddenKeys.includes(name),
    active: host.active === name,
  }));
}

/** Executes formatX for WarScatterChart. */
export function formatX(host: ScatterChartHost, x: number): string {
  if (host.xType === 'category') return host.categories[Math.round(x)] ?? '';
  if (host.xType === 'time')
    return new Intl.DateTimeFormat(host.resolvedLocale, {
      timeZone: 'UTC',
      ...(host.xFormat ?? {
        month: 'short',
        day: 'numeric',
      }),
    }).format(x);
  return new Intl.NumberFormat(host.resolvedLocale, host.xFormat).format(x);
}

/** Executes compareValue for WarScatterChart. */
export function compareValue(host: ScatterChartHost, mark: WarChartMark): number | undefined {
  const before = host.compareData?.find(
    (raw) => field(raw, host.keyField) === mark.label,
  );
  return toNumber(field(before, host.yField)) ?? undefined;
}

/** Executes describe for WarScatterChart. */
export function describe(host: ScatterChartHost, mark: WarChartMark): string {
  const size =
    mark.size === undefined
      ? ''
      : `, ${host.sizeField} ${host.formatValue(mark.size)}`;
  return `${mark.series ? `${mark.series}, ` : ''}${mark.label}: ${host.xTitle || 'x'} ${host.formatX(mark.x!)}, ${host.yTitle || 'y'} ${host.formatValue(mark.y!)}${size}${host.delta(mark)}`;
}

/** Executes tooltipContent for WarScatterChart. */
export function tooltipContent(host: ScatterChartHost, mark: WarChartMark): unknown {
  return host.tooltipFormat ? host.tooltipFormat(mark) : host.describe(mark);
}

/** Executes getTableData for WarScatterChart. */
export function getTableData(host: ScatterChartHost): WarChartTableData {
  const sized = !!host.sizeField;
  return {
    header: [
      host.text.item,
      host.xTitle || 'x',
      host.yTitle || 'y',
      ...(sized ? [host.sizeField] : []),
    ],
    rows: host.visible().map((m) => ({
      key: m.key,
      datum: m.raw,
      category: m.series ? `${m.series} · ${m.label}` : m.label,
      values: [m.x!, m.y!, ...(sized ? [m.size ?? null] : [])],
    })),
  };
}

/** Executes movePoint for WarScatterChart. */
export function movePoint(host: ScatterChartHost, key: string, x: number, y: number): void {
  const mark = host.marks.find((m) => m.key === key);
  if (!mark) return;
  host.edits.push({ key, x: mark.x!, y: mark.y! });
  host.moved.set(key, [x, y]);
  host.emit('point-change', { key, x, y });
  host.requestUpdate();
}

/** Executes undo for WarScatterChart. */
export function undo(host: ScatterChartHost): void {
  const last = host.edits.pop();
  if (!last) return;
  host.moved.set(last.key, [last.x, last.y]);
  host.emit('point-change', last);
  host.requestUpdate();
}

/** Executes addPoints for WarScatterChart. */
export function addPoints(host: ScatterChartHost, ...records: unknown[]): void {
  host.data = [...host.data, ...records];
}

/** Executes removePoint for WarScatterChart. */
export function removePoint(host: ScatterChartHost, key: string): void {
  const raw = host.marks.find((m) => m.key === key)?.raw;
  host.data = host.data.filter((record) => record !== raw);
}
