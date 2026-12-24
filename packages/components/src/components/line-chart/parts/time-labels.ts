/** The ticks of a time axis: how far apart they are and what each one says. */
import { devWarn } from '../../../base/dev-warn.js';
import type { LineChartHost } from '../line-chart-host.js';
import {
  formatTemplate,
  formatTick,
  getOffsetText,
  getRepeatIndex,
  type TimeText,
} from './time-format.js';
import {
  getAutoInterval,
  getCappedInterval,
  getTimeTicks,
  TIME_UNITS,
  type TimeInterval,
} from './time-ticks.js';

/** The charts already told their ticks did not fit. */
const crowded = new WeakSet<LineChartHost>();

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
export function formatTickLabel(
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

/** The interval asked for, widened when the width cannot hold its ticks. */
function getTickInterval(chart: LineChartHost, span: number, width: number) {
  const axis = chart.xAxis;
  const asked = axis?.minTickSpacing ?? (axis?.labels?.showTimeZone ? 96 : 60);
  // Nothing closer than a few pixels can be read, or drawn in time.
  const count = Math.max(1, Math.floor(width / (asked >= 8 ? asked : 8)));
  const wanted =
    axis?.tickInterval ??
    getAutoInterval(span, count, {
      unit: axis?.timeUnit,
      min: axis?.minUnit,
      max: axis?.maxUnit,
    });
  const interval = getCappedInterval(wanted, span, count);
  if (interval !== wanted && !crowded.has(chart)) {
    crowded.add(chart);
    devWarn(
      'war-line-chart',
      'the tick step asked for does not fit; it was widened.',
    );
  }
  return interval;
}

/** The instants of the ticks between the first and last point. */
export function getTickInstants(
  chart: LineChartHost,
  instants: readonly number[],
  width: number,
  time: TimeText,
) {
  // The instants are in order.
  const min = instants[0]!;
  const max = instants.at(-1)!;
  const interval = getTickInterval(chart, max - min, width);
  const found = min === max ? [min] : getTimeTicks(min, max, interval, time);
  return { interval, found };
}
