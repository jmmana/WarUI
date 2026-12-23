/** The time axis: reads instants, places points in proportion and draws calendar ticks. */
import { nothing, svg } from 'lit';
import { devWarn } from '../../../base/dev-warn.js';
import { resolveFirstDay } from '../../../calendar/month.js';
import { lineChartParseTime } from '../line-chart-data-parse.js';
import { readField } from '../line-chart-fields.js';
import type { LineShaped } from '../line-chart-data-types.js';
import type { LineChartHost } from '../line-chart-host.js';
import type { LineScene } from '../line-chart-scene.js';
import {
  formatDay,
  formatPoint,
  formatTemplate,
  formatTick,
  getFiscalPeriod,
  getOffsetText,
  getRepeatIndex,
  type TimeText,
} from './time-format.js';
import {
  getAutoInterval,
  getTimeTicks,
  TIME_UNITS,
  type TimeInterval,
} from './time-ticks.js';
import { DAY, getWallTime, isKnownZone } from './time-zone.js';

/** The record field the text of the instant is written to. */
const TIME_FIELD = 'warTime';

/** The instant behind each category text of a chart. */
const instantsByChart = new WeakMap<LineChartHost, Map<string, number>>();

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
function readInstant(chart: LineChartHost, value: unknown): number | undefined {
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
  return new Map(
    instants.map((instant) => {
      const isOffset =
        chart.xAxis?.labels?.showTimeZone ||
        (finest < DAY && getRepeatIndex(instant, time.zone));
      const text = formatPoint(instant, finest, time);
      return [
        instant,
        isOffset ? `${text} ${getOffsetText(instant, time.zone)}` : text,
      ];
    }),
  );
}

/**
 * Turns the x values into the texts of their instants, in time order. Records
 * that are not times are left out, with one warning.
 */
export function getTimeShape(chart: LineChartHost, shaped: LineShaped) {
  let isBad = false;
  const found = new Set<number>();
  const read = (rows: unknown[], field: string) =>
    rows.flatMap((row) => {
      const instant = readInstant(chart, readField(row, field));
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
  if (isBad)
    shaped.issues.push({
      code: 'bad-time',
      message: 'Some x values are not valid times and were left out',
    });
  const sorted = [...found].sort((a, b) => a - b);
  const texts = formatInstants(chart, sorted);
  instantsByChart.set(chart, new Map(sorted.map((t) => [texts.get(t)!, t])));
  const write = (rows: typeof data) =>
    rows.map(({ record, instant }) => ({
      ...record,
      [TIME_FIELD]: texts.get(instant),
    }));
  return {
    data: write(data),
    categoryKey: TIME_FIELD,
    series: shaped.series.map((s, i) =>
      own[i] ? { ...s, xField: TIME_FIELD, data: write(own[i]) } : s,
    ),
    categoryOrder: sorted.map((t) => texts.get(t)!),
  };
}

/** The offset or the pass of a repeated hour, to tell its two readings apart. */
function getTickSuffix(chart: LineChartHost, instant: number, zone: string) {
  const axis = chart.xAxis;
  if (axis?.labels?.showTimeZone) return ` ${getOffsetText(instant, zone)}`;
  const policy = axis?.dstLabelPolicy ?? 'offset';
  if (policy === 'none' || axis?.labels?.showOffsetOnAmbiguous === false)
    return '';
  const pass = getRepeatIndex(instant, zone);
  if (!pass) return '';
  return policy === 'suffix'
    ? ` (${pass})`
    : ` ${getOffsetText(instant, zone)}`;
}

/** One tick label: the formatter, the template or function, else the text of the unit. */
function formatTickLabel(
  chart: LineChartHost,
  instant: number,
  interval: TimeInterval,
  time: TimeText,
): string {
  const { formatter, format } = chart.xAxis?.labels ?? {};
  if (formatter) return String(formatter(new Date(instant).toISOString(), 0));
  if (typeof format === 'function') return format(new Date(instant));
  const text = format
    ? formatTemplate(format, instant, time)
    : formatTick(instant, interval, time);
  const isClock =
    TIME_UNITS.indexOf(interval.unit) < TIME_UNITS.indexOf('day') ||
    chart.xAxis?.labels?.showTimeZone;
  return isClock ? text + getTickSuffix(chart, instant, time.zone) : text;
}

/** The instants of the ticks between the first and last point. */
function getTickInstants(
  chart: LineChartHost,
  instants: readonly number[],
  width: number,
  time: TimeText,
) {
  const axis = chart.xAxis;
  const min = Math.min(...instants);
  const max = Math.max(...instants);
  const spacing =
    axis?.minTickSpacing ?? (axis?.labels?.showTimeZone ? 96 : 60);
  const interval =
    axis?.tickInterval ??
    getAutoInterval(max - min, Math.floor(width / spacing), {
      unit: axis?.timeUnit,
      min: axis?.minUnit,
      max: axis?.maxUnit,
    });
  const found = min === max ? [min] : getTimeTicks(min, max, interval, time);
  return { interval, found };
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
    min: write(Math.min(...instants)),
    max: write(Math.max(...instants)),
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

/** What the scene asks of a time axis. */
export interface TimeScale {
  /** The position of a category index. */
  xAt: (index: number) => number;
  /** The positions of the ticks. */
  grid: number[];
  render: (scene: LineScene) => unknown;
}

/** Positions, grid and drawing over `width` pixels from `left`; undefined without instants. */
export function createTimeScale(
  chart: LineChartHost,
  left: number,
  width: number,
): TimeScale | undefined {
  const known = instantsByChart.get(chart);
  const instants = chart.resolved.categories.map((c) => known?.get(c) ?? NaN);
  if (!instants.length || instants.some(Number.isNaN)) return undefined;
  // First and last in drawing order, so a reversed axis runs the other way.
  const first = instants[0]!;
  const span = instants.at(-1)! - first;
  const place = (t: number) => left + (span ? (t - first) / span : 0.5) * width;
  const time = getTimeText(chart);
  const { interval, found } = getTickInstants(chart, instants, width, time);
  const ticks = found.map((instant) => ({
    x: place(instant),
    text: formatTickLabel(chart, instant, interval, time),
  }));
  return {
    xAt: (index: number) => place(instants[index]!),
    grid: ticks.map((tick) => tick.x),
    render: (scene: LineScene) =>
      renderTimeAxis(scene, ticks, getTimeAxisName(chart, instants, time)),
  };
}

/** The category index nearest to a position within the plot. */
export function getNearestIndex(chart: LineChartHost, x: number): number {
  const { left, width } = chart.plot;
  const scale = createTimeScale(chart, left, width);
  const far = (i: number) => Math.abs(scale!.xAt(i) - left - x);
  return chart.resolved.categories.reduce(
    (best, _, i) => (scale && far(i) < far(best) ? i : best),
    0,
  );
}
