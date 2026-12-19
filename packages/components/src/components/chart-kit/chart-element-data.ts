import { closestAttribute } from '../../base/locale-watch.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import type { LegendEntry } from '../bar-chart/bar-chart-legend.js';
import { chartMessages } from './chart-messages.js';
import type { WarChartItemDetail, WarChartMark, WarChartMessages, WarChartTableData } from './chart-types.js';
import { field, toNumber } from './chart-fields.js';
import { seriesColor } from './chart-element-constants.js';
import type { ChartElementHost } from './chart-element-host.js';
import type { WarChartElement } from './chart-element.js';

/** Executes reload for WarChartElement. */
export async function reload(host: ChartElementHost): Promise<void> {
  if (!host.source) return;
  host.abort?.abort();
  const abort = (host.abort = new AbortController());
  host.sourceState = 'loading';
  try {
    const records = await host.source(abort.signal);
    if (abort.signal.aborted) return;
    host.sourceData = records;
    host.sourceState = '';
    host.emit('load', { count: records.length });
  } catch (error) {
    if (abort.signal.aborted) return;
    host.sourceState = 'error';
    host.emit('data-error', { message: String(error) });
  }
}

/** Executes records for WarChartElement. */
export function records(host: ChartElementHost): unknown[] {
  let records =
    host.frames?.[host.frame]?.data ?? host.sourceData ?? host.data;
  if (!Array.isArray(records)) records = [];
  for (const [depth, key] of host.drillPath.entries()) {
    const node = records.find(
      (r, i) =>
        String((field(r, host.labelField) as string) ?? i + 1) === key,
    );
    // Groups made by the chart itself are not in the data.
    records =
      (field(node, host.childrenField) as unknown[]) ??
      host.opened.get(host.drillPath.slice(0, depth + 1).join('\n')) ??
      [];
  }
  return host.aggregate === 'none' ? records : host.grouped(records);
}

/** Executes grouped for WarChartElement. */
export function grouped(host: ChartElementHost, records: unknown[]): unknown[] {
  const groups = new Map<string, number[]>();
  for (const mark of host.readRecords(records)) {
    const values = groups.get(mark.label) ?? [];
    if (host.aggregate === 'count' || Number.isFinite(mark.value))
      values.push(mark.value);
    groups.set(mark.label, values);
  }
  return [...groups].map(([label, values]) => {
    const sum = values.reduce((a, b) => a + b, 0);
    const value =
      host.aggregate === 'count'
        ? values.length
        : host.aggregate === 'average'
          ? sum / values.length
          : sum;
    return [label, value];
  });
}

/** Executes readRecords for WarChartElement. */
export function readRecords(host: ChartElementHost, records: unknown[]): WarChartMark[] {
  return records.map((raw, index) => {
    const pair = Array.isArray(raw) ? raw : null;
    const object = typeof raw === 'object' && raw !== null && !pair;
    const label = String(
      (pair ? pair[0] : object ? field(raw, host.labelField) : undefined) ??
        index + 1,
    );
    const value = toNumber(
      pair ? pair[1] : object ? field(raw, host.valueField) : raw,
    );
    const children = object ? field(raw, host.childrenField) : undefined;
    return {
      key: label,
      label,
      value: value ?? NaN,
      color: object
        ? String((field(raw, host.colorField) as string) ?? '')
        : '',
      children: Array.isArray(children) ? children : undefined,
      raw,
    };
  });
}

/** Executes sortMarks for WarChartElement. */
export function sortMarks(host: ChartElementHost, marks: WarChartMark[]): WarChartMark[] {
  if (host.sort === 'none') return marks;
  const collator = new Intl.Collator(host.resolvedLocale, { numeric: true });
  return [...marks].sort((a, b) =>
    host.sort === 'label'
      ? collator.compare(a.label, b.label)
      : (host.sort === 'asc' ? 1 : -1) * (a.value - b.value),
  );
}

/** Executes colorFor for WarChartElement. */
export function colorFor(host: ChartElementHost, mark: Partial<WarChartMark>, index: number): string {
  const threshold = [...(host.thresholds ?? [])]
    .sort((a, b) => b.from - a.from)
    .find((t) => (mark.value ?? NaN) >= t.from);
  if (threshold) return threshold.color;
  const own = Array.isArray(host.colors)
    ? host.colors[index % host.colors.length]
    : host.colors?.[mark.key ?? ''];
  return own || mark.color || seriesColor(index);
}

/** Computes resolvedLocale for WarChartElement. */
export function resolvedLocale(host: ChartElementHost): string {
  const wanted =
    host.locale ||
    closestAttribute(host, 'lang') ||
    WarUIConfig.get().locale ||
    'en';
  try {
    return Intl.getCanonicalLocales(wanted)[0] ?? 'en';
  } catch {
    return 'en';
  }
}

/** Computes text for WarChartElement. */
export function text(host: ChartElementHost): WarChartMessages {
  return chartMessages(host.resolvedLocale, host.messages);
}

/** Executes formatValue for WarChartElement. */
export function formatValue(host: ChartElementHost, value: number): string {
  if (host.formatter) return host.formatter(value);
  if (!Number.isFinite(value)) return '–';
  const text = new Intl.NumberFormat(
    host.resolvedLocale,
    host.valueFormat,
  ).format(value);
  return host.unit ? `${text} ${host.unit}` : text;
}

/** Executes formatPercent for WarChartElement. */
export function formatPercent(host: ChartElementHost, percent: number, digits = 1): string {
  return new Intl.NumberFormat(host.resolvedLocale, {
    style: 'percent',
    maximumFractionDigits: digits,
  }).format(percent / 100);
}

/** Executes countText for WarChartElement. */
export function countText(host: ChartElementHost, count: number): string {
  const one =
    new Intl.PluralRules(host.resolvedLocale).select(count) === 'one';
  return (one ? host.text.itemsOne : host.text.itemsOther).replace(
    '{count}',
    new Intl.NumberFormat(host.resolvedLocale).format(count),
  );
}

/** Executes describe for WarChartElement. */
export function describe(host: ChartElementHost, mark: WarChartMark): string {
  const share =
    mark.percent === undefined ? '' : `, ${host.formatPercent(mark.percent)}`;
  return `${mark.series ? `${mark.series}, ` : ''}${mark.label}: ${host.formatValue(mark.value)}${share}${host.delta(mark)}`;
}

/** Executes delta for WarChartElement. */
export function delta(host: ChartElementHost, mark: WarChartMark): string {
  const before = host.compareValue(mark);
  if (before === undefined) return '';
  const change = mark.value - before;
  const sign = change > 0 ? '+' : '';
  return `, ${host.text.change} ${sign}${host.formatValue(change)}`;
}

/** Executes compareValue for WarChartElement. */
export function compareValue(host: ChartElementHost, mark: WarChartMark): number | undefined {
  if (!host.compareData) return undefined;
  return host.readRecords(host.compareData).find(
    (m) => m.label === mark.label,
  )?.value;
}

/** Executes detail for WarChartElement. */
export function detail(host: ChartElementHost, mark: WarChartMark): WarChartItemDetail {
  const { key, label, value, percent, series, raw } = mark;
  return { key, label, value, percent, series, raw };
}

/** Executes legendKey for WarChartElement. */
export function legendKey(host: ChartElementHost, mark: WarChartMark): string {
  return mark.series ?? mark.key;
}

/** Executes visible for WarChartElement. */
export function visible(host: ChartElementHost): WarChartMark[] {
  return host.marks.filter(
    (m) =>
      !host.hiddenKeys.includes(host.legendKey(m)) &&
      !host.hiddenKeys.includes(m.key),
  );
}

/** Executes legendEntries for WarChartElement. */
export function legendEntries(host: ChartElementHost): LegendEntry[] {
  const seen = new Map<string, WarChartMark>();
  for (const mark of host.marks)
    if (!seen.has(host.legendKey(mark))) seen.set(host.legendKey(mark), mark);
  return [...seen].map(([key, mark], index) => ({
    index,
    label: mark.series ?? mark.label,
    color: mark.color,
    hidden: host.hiddenKeys.includes(key),
    active: host.active === key,
    value:
      host.legendValues && !mark.series
        ? host.formatValue(mark.value)
        : undefined,
  }));
}

/** Executes getTableData for WarChartElement. */
export function getTableData(host: ChartElementHost): WarChartTableData {
  const text = host.text;
  const share = host.marks.some((m) => m.percent !== undefined);
  const compare = !!host.compareData;
  return {
    header: [
      text.item,
      text.value,
      ...(share ? [text.share] : []),
      ...(compare ? [text.previous] : []),
    ],
    rows: host.marks.map((m) => ({
      key: m.key,
      datum: m.raw,
      category: m.series ? `${m.series} · ${m.label}` : m.label,
      values: [
        Number.isFinite(m.value) ? m.value : null,
        ...(share ? [Math.round((m.percent ?? 0) * 100) / 100] : []),
        ...(compare ? [host.compareValue(m) ?? null] : []),
      ],
    })),
  };
}

/** Executes getItems for WarChartElement. */
export function getItems(host: ChartElementHost): WarChartItemDetail[] {
  return host.visible().map((m) => host.detail(m));
}

/** Executes entryKey for WarChartElement. */
export function entryKey(host: ChartElementHost, entry: LegendEntry): string {
  const mark = host.marks.find((m) => (m.series ?? m.label) === entry.label);
  return mark ? host.legendKey(mark) : entry.label;
}
