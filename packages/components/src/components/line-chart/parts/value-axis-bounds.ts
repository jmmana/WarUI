/** The values a value axis must hold: data, soft bounds, baseline and padding. */
import { getExtent } from '../../../base/get-extent.js';
import { devWarn } from '../../../base/dev-warn.js';
import type { WarLineChartYAxis } from '../line-chart-types.js';

/** What `padding` asks of each end; negative amounts are refused. */
function getPadding(axis: WarLineChartYAxis): {
  start: number;
  end: number;
  isPixel: boolean;
} {
  const { padding } = axis;
  const each =
    typeof padding === 'object' ? padding : { start: padding, end: padding };
  const read = (value: number | undefined) => {
    if (value === undefined || value >= 0) return value || 0;
    devWarn('war-line-chart', 'axis `padding` cannot be negative.');
    return 0;
  };
  const isPixel = typeof padding === 'object' && padding.unit === 'pixel';
  return { start: read(each.start), end: read(each.end), isPixel };
}

/** `low` and `high` moved apart as `padding` asks; pixels need the plot height. */
function getPaddedEnds(
  low: number,
  high: number,
  axis: WarLineChartYAxis,
  plotHeight: number | undefined,
): [number, number] {
  const { start, end, isPixel } = getPadding(axis);
  let unit = high - low;
  if (isPixel) {
    if (!plotHeight) return [low, high];
    // At least a tenth of the plot stays for the data.
    const room = Math.max(plotHeight - start - end, plotHeight * 0.1);
    unit /= room;
  }
  return [low - start * unit, high + end * unit];
}

/** Says why an option has no effect or cannot be met. */
function handleBaselineIssues(axis: WarLineChartYAxis): void {
  const { type, includeZero, baseline, min, max } = axis;
  if (type === 'log') {
    if (includeZero || baseline !== undefined)
      devWarn(
        'war-line-chart',
        'a log axis ignores `includeZero` and `baseline`.',
      );
    return;
  }
  if (
    baseline !== undefined &&
    ((min !== undefined && baseline < min) ||
      (max !== undefined && baseline > max))
  )
    devWarn(
      'war-line-chart',
      '`baseline` is outside the hard `min` and `max`.',
    );
}

/** The values of an axis with soft bounds, baseline and padding applied; on a log axis in powers. */
export function getAxisValues(
  values: readonly number[],
  axis: WarLineChartYAxis,
  plotHeight?: number,
): number[] {
  handleBaselineIssues(axis);
  const isLog = axis.type === 'log';
  const usable = (v: number) => Number.isFinite(v) && (!isLog || v > 0);
  const extra = [axis.softMin, axis.softMax, ...(isLog ? [] : [axis.baseline])];
  if (axis.extendToTicks) extra.push(...(axis.tickValues ?? []));
  const all = [
    ...values.filter(Number.isFinite),
    ...extra.filter((v): v is number => v !== undefined && usable(v)),
  ];
  const held = all.filter(usable);
  if (axis.padding === undefined || !held.length) return all;
  const map = isLog ? Math.log10 : (v: number) => v;
  const [first, last] = getExtent(held);
  const low = map(first);
  const high = map(last);
  const ends = getPaddedEnds(low, high, axis, plotHeight);
  return [...all, ...ends.map((v) => (isLog ? 10 ** v : v))];
}
