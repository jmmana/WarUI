/** The time axis: reads instants, places points in proportion and draws calendar ticks. */
import { nothing, svg } from 'lit';
import { devWarn } from '../../../base/dev-warn.js';
import { resolveFirstDay } from '../../../calendar/month.js';
import { lineChartParseTime } from '../line-chart-data-parse.js';
import { readField } from '../line-chart-fields.js';
import type { LineShaped } from '../line-chart-data-types.js';
import type { TimeScale } from '../line-chart-core-types.js';
import type { LineChartHost } from '../line-chart-host.js';
import type { LineScene } from '../line-chart-scene.js';
import type { WarLineChartAxis } from '../line-chart-types.js';
import {
  formatDay,
  formatPoint,
  getFiscalPeriod,
  getOffsetText,
  getRepeatIndex,
  type TimeText,
} from './time-format.js';
import { getTickInstants, formatTickLabel } from './time-labels.js';
import { DAY, getWallTime, isKnownZone } from './time-zone.js';

/** The record field the text of the instant is written to. */
const TIME_FIELD = 'warTime';

/** What the last shaping of a chart read. */
interface TimeShape {
  /** The instant behind each category text. */
  instants: Map<string, number>;
  /** The app record behind each copy the chart draws from. */
  records: Map<unknown, unknown>;
}

const shapes = new WeakMap<LineChartHost, TimeShape>();

/** The last scale of a chart, kept while nothing it was made from changes. */
const scales = new WeakMap<
  LineChartHost,
  { key: unknown[]; scale: TimeScale; places: number[] }
>();
/** The scales of a zoomed window, so that neither throws the other away. */
const windows = new WeakMap<
  LineChartHost,
  { key: unknown[]; scale: TimeScale; places: number[] }
>();

/** The zone, locale and calendar the options ask for. */
function getTimeText(chart: LineChartHost): TimeText {
  const axis = chart.xAxis;
  const asked = axis?.timeZone ?? 'UTC';
  const zone = isKnownZone(asked) ? asked : 'UTC';
  if (zone !== asked)
    devWarn('war-line-chart', `unknown time zone "${asked}"; UTC is used.`);
  const locale = chart.locale ?? chart.localize.locale;
  return {
    zone,
    locale,
    weekStart: resolveFirstDay(axis?.weekStart ?? null, locale || 'en-US'),
    fiscalYearStart: axis?.fiscalYearStart ?? 1,
  };
}

/** The milliseconds of an x value; undefined when it is not a time. */
function parseInstant(
  chart: LineChartHost,
  value: unknown,
): number | undefined {
  const parse = chart.xAxis?.parse;
  const text = lineChartParseTime(parse ? parse(value) : value, {
    unit: 'ms',
    withTime: true,
  });
  return text === undefined ? undefined : Date.parse(text);
}

/** The text of every instant: the date, and the time as fine as the data needs. */
function formatInstants(
  chart: LineChartHost,
  instants: readonly number[],
): Map<number, string> {
  const time = getTimeText(chart);
  const walls = instants.map((t) => getWallTime(t, time.zone));
  const fits = (size: number) => walls.every((wall) => !(wall % size));
  const finest = [DAY, 60_000, 1000].find(fits) ?? 1;
  const used = new Set<string>();
  return new Map(
    instants.map((instant) => {
      const isOffset =
        chart.xAxis?.labels?.showTimeZone || getRepeatIndex(instant, time.zone);
      let text = formatPoint(instant, finest, time);
      if (isOffset) text = `${text} ${getOffsetText(instant, time.zone)}`;
      // The text is the category: two instants must never share one.
      for (let n = 2, base = text; used.has(text); n++) text = `${base} (${n})`;
      used.add(text);
      return [instant, text];
    }),
  );
}

/** The data already warned about. */
const warned = new WeakSet<object>();

/**
 * Turns the x values into the texts of their instants, in time order. Records
 * that are not times are left out, with one warning.
 */
export function getTimeShape(chart: LineChartHost, shaped: LineShaped) {
  let isBad = false;
  const found = new Set<number>();
  const read = (rows: unknown[], field: string) =>
    rows.flatMap((row) => {
      const instant = parseInstant(chart, readField(row, field));
      if (instant === undefined) {
        isBad = true;
        return [];
      }
      found.add(instant);
      return [{ record: row as object, instant }];
    });
  const data = read(shaped.data, shaped.categoryKey);
  const own = shaped.series.map(
    (s) => s.data && read(s.data, s.xField ?? shaped.categoryKey),
  );
  if (isBad) {
    const message = 'Some x values are not valid times and were left out';
    // Warned here, once per data: the chart reports its issues on every read.
    shaped.issues.push({ code: 'bad-time', message, isSaid: true });
    if (!warned.has(shaped.data)) devWarn('war-line-chart', message);
    warned.add(shaped.data);
  }
  const sorted = [...found].sort((a, b) => a - b);
  const texts = formatInstants(chart, sorted);
  const records = new Map<unknown, unknown>();
  shapes.set(chart, {
    instants: new Map(sorted.map((t) => [texts.get(t)!, t])),
    records,
  });
  const write = (rows: typeof data) =>
    rows.map(({ record, instant }) => {
      const copy = { ...record, [TIME_FIELD]: texts.get(instant) };
      records.set(copy, record);
      return copy;
    });
  return {
    data: write(data),
    categoryKey: TIME_FIELD,
    series: shaped.series.map((s, i) =>
      own[i] ? { ...s, xField: TIME_FIELD, data: write(own[i]) } : s,
    ),
    categoryOrder: sorted.map((t) => texts.get(t)!),
  };
}

/** Gives the resolved points the app's own records in place of the copies. */
export function setAppRecords(chart: LineChartHost): void {
  const records = shapes.get(chart)?.records;
  for (const series of chart.resolved.series)
    for (const point of series.points)
      if (point && records?.has(point.datum))
        point.datum = records.get(point.datum);
}

/** The axis as read aloud: what it is and the span it covers. */
function getTimeAxisName(
  chart: LineChartHost,
  instants: readonly number[],
  time: TimeText,
): string {
  const write = (instant: number) =>
    time.fiscalYearStart === 1
      ? formatDay(instant, time)
      : chart.localize.message(
          'lineChartFiscalQuarter',
          getFiscalPeriod(instant, time),
        );
  return chart.localize.message('lineChartAxisRange', {
    axis: chart.localize.message('lineChartTimeAxis'),
    // The instants are in order.
    min: write(instants[0]!),
    max: write(instants.at(-1)!),
  });
}

/** Bottom time axis with its ticks. */
function renderTimeAxis(
  scene: LineScene,
  ticks: { x: number; text: string }[],
  name: string,
) {
  const { chart, left, top, pw, ph, rot, width } = scene;
  const base = top + ph;
  const y = base + scene.gaps.x + (rot ? 10 : 16);
  const anchor = (x: number, text: string) => {
    if (rot) return rot < 0 ? 'end' : 'start';
    // The outer labels stay inside the chart.
    return x + text.length * 3.3 > width ? 'end' : 'middle';
  };
  return svg`<g class="axis axis-x" part="axis" role="img" aria-label=${name}>
  ${chart.xAxis?.line === false ? nothing : svg`<line class="axis-line" x1=${left} x2=${left + pw} y1=${base} y2=${base}></line>`}
  ${ticks.map(({ x, text }) => svg`<text x=${x} y=${y} dy=${rot ? '0.35em' : nothing} text-anchor=${anchor(x, text)} transform=${rot ? `rotate(${rot} ${x} ${y})` : nothing}>${text}</text>`)}</g>`;
}

/** The instant of one category of a time axis. */
export const getInstant = (
  chart: LineChartHost,
  category: string,
): number | undefined => shapes.get(chart)?.instants.get(category);

/** Positions, grid and drawing over `width` pixels from `left`; undefined without instants. */
export function createTimeScale(
  chart: LineChartHost,
  left: number,
  width: number,
  view?: readonly [from: number, to: number],
): TimeScale | undefined {
  const cache = view ? windows : scales;
  // A redraw for the pointer keeps the scale: it formats every tick.
  const locale = chart.locale ?? chart.localize.locale;
  const key = [
    chart.resolved,
    chart.xAxis,
    locale,
    left,
    width,
    ...(view ?? []),
  ];
  const last = cache.get(chart);
  if (last?.key.every((part, i) => part === key[i])) return last.scale;
  const known = shapes.get(chart)?.instants;
  const instants = chart.resolved.categories.map((c) => known?.get(c) ?? NaN);
  if (!instants.length || instants.some(Number.isNaN)) return undefined;
  // First and last in drawing order, so a reversed axis runs the other way.
  const whole = instants.at(-1)! - instants[0]!;
  const first = instants[0]! + (view?.[0] ?? 0) * whole;
  const span = view ? (view[1] - view[0]) * whole : whole;
  // What the ticks and the name of the axis cover.
  const ends = view ? [first, first + span] : instants;
  const place = (t: number) => left + (span ? (t - first) / span : 0.5) * width;
  const places = instants.map(place);
  const time = getTimeText(chart);
  const { interval, found } = getTickInstants(chart, ends, width, time);
  const ticks = found.map((instant) => ({
    x: place(instant),
    text: formatTickLabel(chart, instant, interval, time),
  }));
  const name = getTimeAxisName(chart, ends, time);
  const scale: TimeScale = {
    xAt: (index) => places[index]!,
    grid: ticks.map((tick) => tick.x),
    ticks,
    render: (scene) => renderTimeAxis(scene, ticks, name),
  };
  cache.set(chart, { key, scale, places });
  return scale;
}

/** The category index nearest to a position within the plot. */
export function getNearestIndex(chart: LineChartHost, x: number): number {
  const places = scales.get(chart)?.places ?? [];
  const target = chart.plotBox.left + x;
  // The positions run one way, the other on a reversed axis.
  const way = places[0]! > places.at(-1)! ? -1 : 1;
  let low = 0;
  let high = places.length - 1;
  while (high - low > 1) {
    const middle = (low + high) >> 1;
    if ((places[middle]! - target) * way < 0) low = middle;
    else high = middle;
  }
  const isHigh =
    Math.abs(places[high]! - target) < Math.abs(places[low]! - target);
  return Math.max(0, isHigh ? high : low);
}

/** `getAxis('x')` of a time axis: its first and last instant. */
export function getTimeAxis(chart: LineChartHost): WarLineChartAxis {
  return {
    id: 'x',
    type: 'time',
    getDomain: () => {
      const all = [...(shapes.get(chart)?.instants.values() ?? [])];
      return all.length ? [all[0]!, all.at(-1)!] : [0, 1];
    },
  };
}
