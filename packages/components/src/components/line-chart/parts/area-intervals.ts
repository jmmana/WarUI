/** `series[].intervals`: nested bands, widest first. */
import { devWarn } from '../../../base/dev-warn.js';
import type { ResolvedSeries } from '../line-chart-core-types.js';
import type { LineBand } from '../features/line-chart-area.js';
import { readField, toNumber } from '../line-chart-core.js';

/** The bounds of one level at every record. */
function getBounds(s: ResolvedSeries, key: string) {
  return s.points.map((p) => toNumber(readField(p?.datum, key)));
}

/** The mean width of one level. */
function getWidth(s: ResolvedSeries, low: string, high: string): number {
  const lows = getBounds(s, low);
  const widths = getBounds(s, high).flatMap((h, i) =>
    h === null || lows[i] === null ? [] : [Math.abs(h - lows[i]!)],
  );
  return widths.reduce((sum, w) => sum + w, 0) / (widths.length || 1);
}

/** Whether `inner` leaves `outer` at any record. */
function hasOverflow(s: ResolvedSeries, outer: LineBand, inner: LineBand) {
  const [a, b, c, d] = [outer.low!, outer.high!, inner.low!, inner.high!].map(
    (key) => getBounds(s, key),
  );
  return a!.some(
    (low, i) =>
      (low !== null && c![i] !== null && c![i]! < low) ||
      (b![i] !== null && d![i] !== null && d![i]! > b![i]!),
  );
}

/** The bands of the levels: widest first, each more opaque than the one around it. */
export function getIntervalBands(s: ResolvedSeries): LineBand[] {
  const levels = [...s.def!.intervals!]
    .map((level) => ({
      level,
      width: getWidth(s, level.lowKey, level.highKey),
    }))
    .sort((a, b) => b.width - a.width);
  const [widest, narrowest] = s.def!.intervalOpacityScale ?? [0.12, 0.45];
  const last = Math.max(1, levels.length - 1);
  const bands = levels.map(({ level }, i): LineBand => ({
    isSwapping: true,
    low: level.lowKey,
    high: level.highKey,
    label: level.label ?? `${level.lowKey} – ${level.highKey}`,
    opacity: level.opacity ?? widest + ((narrowest - widest) * i) / last,
  }));
  if (bands.some((band, i) => i > 0 && hasOverflow(s, bands[i - 1]!, band)))
    devWarn(
      'war-line-chart',
      `Series "${s.id}": a narrower interval leaves a wider one.`,
    );
  return bands;
}
